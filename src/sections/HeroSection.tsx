import { ArrowUpRight, ChevronLeft, ChevronRight, Download, Rocket } from 'lucide-react';
import { useEffect, useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { FloatingCube3D, Hero3DCore, HeroPolySatellite } from '../components/Hero3DCore';
import { HeroParticles } from '../components/HeroParticles';
import { Magnetic } from '../components/Motion';
import { PortraitFrame } from '../components/PortraitFrame';
import { RocketSvg } from '../components/RocketEffects';
import { GitHubIcon, LeetCodeIcon, LinkedInIcon } from '../components/SocialIcons';
import { PROFILE } from '../data/profile';
import { FLAGSHIP_PROJECTS } from '../data/projects';
import { cn } from '../lib/utils';

export function HeroSection() {
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [portraitGlare, setPortraitGlare] = useState({ x: 50, y: 50, active: false });

  // Auto-rotate Featured Project 3D deck every 3.6s (pauses on hover/focus or reduced motion)
  useEffect(() => {
    if (isCarouselPaused) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      setFeaturedIndex((prev) => (prev + 1) % FLAGSHIP_PROJECTS.length);
    }, 3600);

    return () => window.clearInterval(timer);
  }, [isCarouselPaused, featuredIndex]);

  function handleMouseMove(e: MouseEvent<HTMLElement>) {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx, y: ny });
  }

  function handleMouseLeave() {
    setParallax({ x: 0, y: 0 });
    setPortraitGlare((prev) => ({ ...prev, active: false }));
  }

  function handlePortraitMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setPortraitGlare({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  }

  function stepCarousel(delta: number) {
    setFeaturedIndex(
      (prev) => (prev + delta + FLAGSHIP_PROJECTS.length) % FLAGSHIP_PROJECTS.length
    );
  }

  return (
    <section
      id="home"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative bg-burnt-orange overflow-hidden lg:min-h-[850px] xl:min-h-[900px] lg:pt-32 xl:pt-36 lg:pb-16 px-page-margin-mobile py-gutter-xl lg:px-page-margin-desktop flex items-center"
    >
      {/* Live interactive floating constellation + twinkling stars + meteors */}
      <HeroParticles />

      {/* Animated 3D Perspective Horizon Grid + atmospheric glow floor */}
      <div aria-hidden="true" className="hero-perspective-grid opacity-45 lg:opacity-95 z-[1]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-44 hero-horizon-glow z-[1]" />

      {/* Sweeping volumetric diagonal light shafts */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-[12%] w-64 h-[145%] hero-light-shaft blur-2xl z-[1]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[18%] w-48 h-[135%] hero-light-shaft-alt blur-3xl z-[1]"
      />

      {/* Centerpiece: True 3D Geodesic Sphere + Glass Core + Radar Reticle + Comet Gyroscope */}
      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute left-[27.5%] xl:left-[28.5%] top-[21.5%] z-[3] opacity-95 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${(parallax.x * -22).toFixed(1)}px, ${(parallax.y * -16).toFixed(1)}px, 0)`,
        }}
      >
        <Hero3DCore />
      </div>

      {/* Flanking 3D Wireframe Polyhedron Satellites balancing open Hero sky */}
      <div
        aria-hidden="true"
        className="hidden xl:block pointer-events-none absolute right-[0.8%] top-[11%] z-[4] opacity-95 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${(parallax.x * 16).toFixed(1)}px, ${(parallax.y * 12).toFixed(1)}px, 0)`,
        }}
      >
        <HeroPolySatellite variant="octahedron" size={102} />
      </div>
      <div
        aria-hidden="true"
        className="hidden xl:block pointer-events-none absolute left-[21%] top-[11%] z-[2] opacity-75 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${(parallax.x * -14).toFixed(1)}px, ${(parallax.y * -10).toFixed(1)}px, 0)`,
        }}
      >
        <HeroPolySatellite variant="tetrahedron" size={96} />
      </div>

      {/* True 6-faced CSS 3D tumbling translucent cubes */}
      <FloatingCube3D
        size={48}
        className="hidden lg:block absolute left-[41%] top-[11.5%] z-[6]"
      />
      <FloatingCube3D
        size={36}
        slow
        className="hidden xl:block absolute left-[24%] bottom-[13%] z-[6]"
      />
      <FloatingCube3D
        size={26}
        slow
        className="hidden xl:block absolute right-[6.5%] bottom-[14%] z-[6] opacity-90"
      />
      <FloatingCube3D
        size={28}
        className="lg:hidden absolute right-5 top-6 z-[2] opacity-90"
      />

      {/* Sleek cruising orbital rocket + distant high-altitude secondary rocket */}
      <div
        aria-hidden="true"
        className="hidden lg:flex pointer-events-none absolute left-0 bottom-[26%] z-[4] items-center animate-rocket-cruise opacity-95"
      >
        <div className="relative flex flex-col items-center">
          <RocketSvg className="w-11 h-20 drop-shadow-[0_0_20px_rgba(255,255,255,0.75)]" />
          <span className="w-1.5 h-24 bg-gradient-to-b from-soft-white/80 via-orange-glow/45 to-transparent rounded-full -mt-2 blur-[1px]" />
        </div>
      </div>
      <div
        aria-hidden="true"
        className="hidden xl:flex pointer-events-none absolute left-[6%] top-[44%] z-[2] items-center animate-rocket-distant"
      >
        <div className="relative flex flex-col items-center">
          <RocketSvg className="w-6 h-11 opacity-85" />
          <span className="w-1 h-16 bg-gradient-to-b from-soft-white/70 to-transparent rounded-full -mt-1 blur-[0.5px]" />
        </div>
      </div>

      {/* Floating telemetry pill — subtle aerospace accent */}
      <span
        aria-hidden="true"
        className="hidden xl:inline-flex items-center gap-1.5 pointer-events-none select-none absolute left-[3%] top-[12.5%] px-3 py-1 rounded-full bg-deep-black/30 backdrop-blur-sm border border-deep-black/30 text-soft-white font-mono text-[10px] font-bold tracking-wider animate-float-soft z-20 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${(parallax.x * -12).toFixed(1)}px, ${(parallax.y * -8).toFixed(1)}px, 0)`,
        }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-soft-white animate-pulse" />
        ORBIT // 2024–2028 • ECS
      </span>

      {/* Subtle ambient outer orbital arcs behind left and right edges */}
      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute -left-28 top-[16%] w-[440px] h-[440px] rounded-full border border-deep-black/15 animate-orbit-slow"
      >
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-soft-white/85 shadow-md" />
        <span className="absolute bottom-8 -right-1 w-2.5 h-2.5 rounded-full bg-deep-black/45" />
      </div>
      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute -right-24 -bottom-24 w-[500px] h-[500px] rounded-full border border-deep-black/14 animate-orbit-reverse"
      >
        <span className="absolute top-14 left-6 w-3 h-3 rounded-full bg-soft-white/70" />
      </div>

      {/* Floating ambient code & domain pills — positioned clear of copy with gentle parallax */}
      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute left-[33.5%] bottom-[12.5%] z-[6] transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${(parallax.x * 14).toFixed(1)}px, ${(parallax.y * 10).toFixed(1)}px, 0)`,
        }}
      >
        <span className="inline-flex select-none px-3.5 py-1.5 rounded-full bg-soft-white/40 backdrop-blur-sm border border-soft-white/60 text-deep-black font-mono text-[11px] font-bold shadow-lg animate-float-drift-alt">
          &#123; SYSTEM.ARCH &#125;
        </span>
      </div>
      <div
        aria-hidden="true"
        className="hidden xl:block pointer-events-none absolute left-[3%] bottom-[2.5%] z-[6] transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${(parallax.x * -10).toFixed(1)}px, ${(parallax.y * 8).toFixed(1)}px, 0)`,
        }}
      >
        <span className="inline-flex select-none px-3 py-1 rounded-full bg-deep-black/20 backdrop-blur-sm border border-deep-black/25 text-deep-black/90 font-mono text-[10px] font-bold animate-float-drift-slow">
          FINTECH • HEALTHTECH • 3D WEB
        </span>
      </div>

      {/* Mobile Hero — faithfully reproduces satyabrata._portfolio_mobile/screen.png with subtle 3D polish */}
      <div className="lg:hidden w-full flex flex-col gap-gutter-lg relative z-10">
        <div
          className="relative inline-flex w-fit p-[2px] rounded-full overflow-hidden shadow-[0_12px_28px_-8px_rgba(8,8,8,0.5)] animate-hero-enter"
          style={{ animationDelay: '0ms' }}
        >
          <span aria-hidden="true" className="hero-conic-dark-pill absolute -inset-[100%]" />
          <span className="relative inline-flex items-center gap-2 px-4 py-2 rounded-full bg-deep-black text-soft-white font-body text-[12.5px] font-bold tracking-[0.12em] uppercase leading-none">
            <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-burnt-orange opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-burnt-orange" />
            </span>
            {PROFILE.greeting}
          </span>
        </div>

        <h1
          className="font-headline text-display-xl-mobile sm:text-[42px] sm:leading-[44px] uppercase text-soft-white hero-headline-3d animate-hero-enter"
          style={{ animationDelay: '100ms' }}
        >
          {PROFILE.heroHeadline}
        </h1>
        <p
          className="font-body text-body-md text-on-burnt-orange font-semibold animate-hero-enter"
          style={{ animationDelay: '180ms' }}
        >
          {PROFILE.heroSubtitle}
        </p>

        <div className="animate-hero-enter relative" style={{ animationDelay: '240ms' }}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 -right-4 opacity-85 z-0"
          >
            <HeroPolySatellite variant="octahedron" size={68} />
          </div>
          <div className="relative p-[8px] rounded-lg z-10">
            <span aria-hidden="true" className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-soft-white/90 rounded-tl-md" />
            <span aria-hidden="true" className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-soft-white/90 rounded-tr-md" />
            <span aria-hidden="true" className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-deep-black/75 rounded-bl-md" />
            <span aria-hidden="true" className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-deep-black/75 rounded-br-md" />
            <div className="relative rounded-md overflow-hidden border-2 border-deep-black bg-deep-black h-72 w-full shadow-2xl animate-float-3d">
              <PortraitFrame
                alt={`Portrait of ${PROFILE.name}`}
                objectPositionClass="object-[50%_15%]"
              />
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-16 about-scanline opacity-45" />
            </div>
          </div>
        </div>

        <div
          className="flex flex-col gap-gutter-sm animate-hero-enter"
          style={{ animationDelay: '320ms' }}
        >
          <a
            href="#projects"
            className="hero-cta-sonar relative w-full inline-flex items-center justify-center gap-gutter-xs py-gutter-md rounded-full bg-soft-white text-deep-black font-body text-label-lg uppercase hover:bg-warm-ivory hover:-translate-y-0.5 transition-all duration-state-change shadow-md"
          >
            <span>Explore My Projects</span>
            <ArrowUpRight className="w-[18px] h-[18px]" aria-hidden="true" />
          </a>
          <a
            href="#resume"
            className="relative w-full p-[1.5px] rounded-full overflow-hidden shadow-[0_14px_30px_-10px_rgba(8,8,8,0.55)]"
          >
            <span aria-hidden="true" className="hero-conic-dark-pill absolute -inset-[120%]" />
            <span className="relative w-full inline-flex items-center justify-center gap-2.5 py-gutter-md rounded-full bg-deep-black text-warm-ivory font-body text-label-lg uppercase hover:bg-charcoal-surface transition-colors duration-state-change">
              <span className="w-6 h-6 rounded-full bg-burnt-orange text-deep-black flex items-center justify-center shrink-0">
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>Download Resume</span>
            </span>
          </a>

          {/* Bigger colorful floating brand badges on mobile */}
          <div className="flex items-center justify-center gap-4 pt-1">
            {[
              {
                label: 'GitHub',
                href: PROFILE.socials.github,
                Icon: GitHubIcon,
                style: {
                  background: 'linear-gradient(135deg, #24292F 0%, #6E40C9 100%)',
                  boxShadow: '0 10px 22px -6px rgba(8, 8, 8, 0.55), 0 0 18px -4px rgba(137, 87, 229, 0.65)',
                },
                iconClass: 'w-6 h-6 fill-current text-soft-white',
                borderClass: 'ring-2 ring-soft-white/85',
                delay: '0s',
              },
              {
                label: 'LinkedIn',
                href: PROFILE.socials.linkedin,
                Icon: LinkedInIcon,
                style: {
                  background: 'linear-gradient(135deg, #0A66C2 0%, #004182 100%)',
                  boxShadow: '0 10px 22px -6px rgba(8, 8, 8, 0.55), 0 0 18px -4px rgba(10, 102, 194, 0.72)',
                },
                iconClass: 'w-6 h-6 fill-current text-soft-white',
                borderClass: 'ring-2 ring-soft-white/85',
                delay: '0.5s',
              },
              {
                label: 'LeetCode',
                href: PROFILE.socials.leetcode,
                Icon: LeetCodeIcon,
                style: {
                  background: 'linear-gradient(135deg, #1E1A16 0%, #0B0B0D 100%)',
                  boxShadow: '0 10px 22px -6px rgba(8, 8, 8, 0.6), 0 0 18px -4px rgba(255, 161, 22, 0.7)',
                },
                iconClass: 'w-6 h-6 fill-current text-[#FFA116]',
                borderClass: 'ring-2 ring-[#FFA116]',
                delay: '1s',
              },
            ].map(({ label, href, Icon, style, iconClass, borderClass, delay }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} Profile`}
                className={cn(
                  'w-12 h-12 rounded-2xl flex items-center justify-center animate-hero-social-float transition-transform duration-300 hover:scale-110',
                  borderClass
                )}
                style={{ ...style, animationDelay: delay }}
              >
                <Icon className={iconClass} />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop Hero — ultra-rich 3D editorial showcase */}
      <div className="hidden lg:grid portfolio-container grid-cols-12 gap-gutter-lg items-stretch relative z-10">
        {/* LEFT: Burnt-Orange Editorial Column with subtle 3D parallax typography */}
        <div className="col-span-6 flex flex-col justify-between py-gutter-xl pr-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            {/* Bigger conic animated greeting pill */}
            <div
              className="relative inline-flex w-fit p-[2px] rounded-full overflow-hidden shadow-[0_16px_34px_-10px_rgba(8,8,8,0.55)] animate-hero-enter"
              style={{ animationDelay: '40ms' }}
            >
              <span aria-hidden="true" className="hero-conic-dark-pill absolute -inset-[120%]" />
              <span className="relative inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-deep-black text-soft-white font-body text-[14px] font-bold tracking-[0.14em] uppercase leading-none">
                <span className="relative flex h-3 w-3 shrink-0" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-burnt-orange opacity-80" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-burnt-orange shadow-[0_0_10px_#FF713B]" />
                </span>
                <span>{PROFILE.greeting}</span>
              </span>
            </div>

            {/* 3D stepped extruded headline with staggered per-word depth parallax & glint sweep */}
            <h1 className="font-headline text-[82px] xl:text-display-xl leading-[0.92] uppercase text-soft-white hero-headline-3d text-balance flex flex-col">
              <span
                className="animate-hero-enter transition-transform duration-300 ease-out"
                style={{
                  animationDelay: '120ms',
                  transform: `translate3d(${(parallax.x * -5).toFixed(1)}px, ${(parallax.y * -4).toFixed(1)}px, 0)`,
                }}
              >
                <span className="hero-word-sheen">Building</span>
              </span>
              <span
                className="animate-hero-enter transition-transform duration-300 ease-out"
                style={{
                  animationDelay: '220ms',
                  transform: `translate3d(${(parallax.x * -10).toFixed(1)}px, ${(parallax.y * -7).toFixed(1)}px, 0)`,
                }}
              >
                <span className="hero-word-sheen" style={{ animationDelay: '0.35s' }}>
                  Digital
                </span>
              </span>
              <span
                className="animate-hero-enter transition-transform duration-300 ease-out"
                style={{
                  animationDelay: '320ms',
                  transform: `translate3d(${(parallax.x * -15).toFixed(1)}px, ${(parallax.y * -10).toFixed(1)}px, 0)`,
                }}
              >
                <span className="hero-word-sheen" style={{ animationDelay: '0.7s' }}>
                  Experiences.
                </span>
              </span>
            </h1>

            {/* Intro subtitle with animated dark vertical reading rail */}
            <div
              className="relative pl-4 max-w-[46ch] animate-hero-enter"
              style={{ animationDelay: '410ms' }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-1 bottom-1 w-[2px] rounded-full bg-deep-black/28 overflow-hidden"
              >
                <span className="block w-full h-8 bg-gradient-to-b from-transparent via-soft-white to-transparent about-rail-pulse" />
              </div>
              <p className="font-body text-body-lg text-on-burnt-orange text-pretty font-semibold">
                {PROFILE.heroSubtitle}
              </p>
            </div>
          </div>

          <div
            className="flex flex-col gap-gutter-lg pt-gutter-xl animate-hero-enter"
            style={{ animationDelay: '480ms' }}
          >
            <div className="flex flex-wrap items-center gap-gutter-md">
              <Magnetic>
                <a
                  href="#projects"
                  className="hero-cta-sonar relative group shimmer-surface inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-soft-white text-deep-black font-body text-label-lg uppercase hover:bg-warm-ivory transition-colors duration-state-change shadow-2xl"
                >
                  <Rocket
                    className="w-4 h-4 text-burnt-orange rocket-kick shrink-0"
                    aria-hidden="true"
                  />
                  <span>Explore My Projects</span>
                  <ArrowUpRight
                    className="w-[18px] h-[18px] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-state-change"
                    aria-hidden="true"
                  />
                </a>
              </Magnetic>
              <Magnetic strength={0.18}>
                <a
                  href="#resume"
                  className="group relative inline-flex p-[2px] rounded-full overflow-hidden shadow-[0_18px_36px_-10px_rgba(8,8,8,0.62)] hover:shadow-[0_22px_44px_-10px_rgba(8,8,8,0.72),0_0_24px_-4px_rgba(251,250,248,0.45)] transition-shadow duration-300"
                >
                  <span aria-hidden="true" className="hero-conic-dark-pill absolute -inset-[120%]" />
                  <span className="relative shimmer-surface inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-deep-black text-warm-ivory font-body text-label-lg uppercase group-hover:bg-charcoal-surface transition-colors duration-state-change">
                    <span className="w-6 h-6 rounded-full bg-burnt-orange text-deep-black flex items-center justify-center shadow-[0_0_12px_rgba(244,81,38,0.55)] group-hover:bg-bright-orange group-hover:scale-110 transition-all duration-300 shrink-0">
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span>Download Resume</span>
                  </span>
                </a>
              </Magnetic>
            </div>

            {/* Larger, colorful, 3D floating animated social emblems */}
            <div className="flex flex-wrap items-center gap-5 pt-1">
              {[
                {
                  label: 'GitHub',
                  href: PROFILE.socials.github,
                  Icon: GitHubIcon,
                  style: {
                    background: 'linear-gradient(135deg, #24292F 0%, #6E40C9 100%)',
                    boxShadow: '0 14px 28px -8px rgba(8, 8, 8, 0.58), 0 0 24px -4px rgba(137, 87, 229, 0.65)',
                  },
                  haloBg: 'bg-[#8957E5]/45',
                  ringClass: 'ring-2 ring-soft-white/90',
                  iconClass: 'w-7 h-7 fill-current text-soft-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]',
                  delay: '0s',
                },
                {
                  label: 'LinkedIn',
                  href: PROFILE.socials.linkedin,
                  Icon: LinkedInIcon,
                  style: {
                    background: 'linear-gradient(135deg, #0A66C2 0%, #004182 100%)',
                    boxShadow: '0 14px 28px -8px rgba(8, 8, 8, 0.58), 0 0 24px -4px rgba(10, 102, 194, 0.78)',
                  },
                  haloBg: 'bg-[#0A66C2]/55',
                  ringClass: 'ring-2 ring-soft-white/90',
                  iconClass: 'w-7 h-7 fill-current text-soft-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]',
                  delay: '0.55s',
                },
                {
                  label: 'LeetCode',
                  href: PROFILE.socials.leetcode,
                  Icon: LeetCodeIcon,
                  style: {
                    background: 'linear-gradient(135deg, #221C16 0%, #08080A 100%)',
                    boxShadow: '0 14px 28px -8px rgba(8, 8, 8, 0.66), 0 0 24px -4px rgba(255, 161, 22, 0.72)',
                  },
                  haloBg: 'bg-[#FFA116]/50',
                  ringClass: 'ring-2 ring-[#FFA116]',
                  iconClass: 'w-7 h-7 fill-current text-[#FFA116] drop-shadow-[0_2px_6px_rgba(255,161,22,0.55)]',
                  delay: '1.1s',
                },
              ].map(({ label, href, Icon, style, haloBg, ringClass, iconClass, delay }) => (
                <Magnetic key={label} strength={0.3}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label} Profile`}
                    className="group relative flex flex-col items-center gap-1.5 focus:outline-none"
                  >
                    <div
                      className="relative animate-hero-social-float"
                      style={{ animationDelay: delay }}
                    >
                      {/* Pulsing ambient brand halo */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'pointer-events-none absolute -inset-1 rounded-[18px] blur-md opacity-45 group-hover:opacity-95 group-hover:scale-110 transition-all duration-300',
                          haloBg
                        )}
                      />
                      <span
                        className={cn(
                          'relative w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:-translate-y-1',
                          ringClass
                        )}
                        style={style}
                      >
                        {/* Top glass specular reflection */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent"
                        />
                        <Icon className={cn('relative z-10', iconClass)} />
                      </span>
                    </div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-deep-black/90 group-hover:text-soft-white transition-colors duration-200 drop-shadow-[0_1px_1px_rgba(255,255,255,0.2)]">
                      {label}
                    </span>
                  </a>
                </Magnetic>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: True 3D Layered Warm-Ivory Editorial Command Panel */}
        <div
          className="col-span-6 relative animate-hero-enter"
          style={{ animationDelay: '220ms', perspective: '1350px' }}
        >
          {/* Dual subtle counter-rotating orbital arcs peeking behind ivory panel */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute -top-10 -right-10 w-48 h-48 rounded-full border border-soft-white/50 animate-orbit-tilt z-0"
          >
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-soft-white shadow-[0_0_16px_rgba(255,255,255,0.95)]" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute -bottom-8 -left-8 w-40 h-40 rounded-full border border-deep-black/30 animate-orbit-reverse z-0"
          >
            <span className="absolute top-2 left-5 w-2.5 h-2.5 rounded-full bg-deep-black/75" />
          </div>

          <div
            className="rounded-2xl p-gutter-xl h-full flex flex-col justify-between gap-gutter-lg relative transition-transform duration-300 ease-out z-10"
            style={{
              transformStyle: 'preserve-3d',
              transform: `translate3d(${(parallax.x * -10).toFixed(1)}px, ${(parallax.y * -8).toFixed(1)}px, 0) rotateY(${(parallax.x * 5.2).toFixed(2)}deg) rotateX(${(parallax.y * -4.0).toFixed(2)}deg)`,
            }}
          >
            {/* Dedicated recessed ivory backing plane with rotating conic rim glow (translateZ(-18px)) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl p-[2px] shadow-[0_40px_96px_rgba(8,8,8,0.46)] overflow-hidden"
              style={{ transform: 'translateZ(-18px)' }}
            >
              <div className="hero-conic-ivory-rim absolute -inset-[45%]" />
              <div className="absolute inset-[2px] rounded-[14px] bg-warm-ivory overflow-hidden">
                <div className="shimmer-surface w-full h-full">
                  <div className="absolute inset-0 hero-ivory-blueprint opacity-55" />
                  <div className="absolute -left-16 -bottom-16 w-80 h-80 rounded-full bg-burnt-orange/30 blur-3xl animate-glow-pulse" />
                  <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-orange-glow/25 blur-3xl animate-orb-wander-alt" />
                  {/* Subtle geometric radar arc watermark */}
                  <div className="absolute -right-24 -bottom-24 w-72 h-72 rounded-full border border-burnt-orange/15 animate-orbit-slow" />
                </div>
              </div>
            </div>

            {/* Pulsing HUD corner brackets floating above ivory panel rim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ transform: 'translateZ(12px)' }}
            >
              <span className="absolute -top-1 -left-1 w-6 h-6 border-t-2 border-l-2 border-deep-black/75 rounded-tl-xl animate-about-corner" />
              <span className="absolute -top-1 -right-1 w-6 h-6 border-t-2 border-r-2 border-deep-black/75 rounded-tr-xl animate-about-corner" />
              <span className="absolute -bottom-1 -left-1 w-6 h-6 border-b-2 border-l-2 border-deep-black/75 rounded-bl-xl animate-about-corner" />
              <span className="absolute -bottom-1 -right-1 w-6 h-6 border-b-2 border-r-2 border-deep-black/75 rounded-br-xl animate-about-corner" />
            </div>

            <div
              className="relative z-10 flex flex-col gap-gutter-sm pl-14 xl:pl-20 transition-transform duration-300 ease-out"
              style={{ transform: 'translateZ(20px)' }}
            >
              <span className="inline-flex items-center gap-2 font-body text-label-sm uppercase text-light-primary">
                <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
                {PROFILE.heroPanelEyebrow}
              </span>
              <p className="font-body text-title-lg text-light-on-surface text-pretty">
                {PROFILE.heroPanelStatement}
              </p>
            </div>

            <div
              className="relative z-10 grid grid-cols-12 gap-gutter-md items-end"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Elevated Holographic Portrait Frame (translateZ(40px)) */}
              <div
                className="col-span-6 relative transition-transform duration-300 ease-out"
                style={{
                  transform: `translate3d(${(parallax.x * 16).toFixed(1)}px, ${(parallax.y * 12).toFixed(1)}px, 40px)`,
                }}
                onMouseMove={handlePortraitMove}
                onMouseLeave={() => setPortraitGlare((prev) => ({ ...prev, active: false }))}
              >
                <div className="relative rounded-md overflow-hidden border-2 border-burnt-orange bg-deep-black shadow-[0_30px_54px_-12px_rgba(8,8,8,0.42)] h-[290px] xl:h-[310px] animate-float-3d animate-border-glow">
                  <PortraitFrame
                    alt={`Portrait of ${PROFILE.name}`}
                    objectPositionClass="object-[50%_15%]"
                  />
                  {/* Soft vertical scanline sheen + cursor specular highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-20 about-scanline opacity-45"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300 mix-blend-screen"
                    style={{
                      opacity: portraitGlare.active ? 0.48 : 0,
                      background: `radial-gradient(240px circle at ${portraitGlare.x}% ${portraitGlare.y}%, rgba(255, 224, 205, 0.6), transparent 65%)`,
                    }}
                  />
                </div>
              </div>

              <div
                className="col-span-6 flex flex-col gap-gutter-md"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Academic Status Card (translateZ(30px)) */}
                <div
                  className="transition-transform duration-300 ease-out"
                  style={{
                    transform: `translate3d(${(parallax.x * 18).toFixed(1)}px, ${(parallax.y * 10).toFixed(1)}px, 30px)`,
                  }}
                >
                  <div className="relative rounded-lg bg-light-surface-container border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs shadow-[0_22px_40px_-12px_rgba(8,8,8,0.26)] overflow-hidden animate-float-soft">
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[2px] bg-light-outline-variant beam-line"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-body text-label-sm uppercase text-light-primary">
                        <span className="relative flex h-2 w-2" aria-hidden="true">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-burnt-orange opacity-70" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-burnt-orange" />
                        </span>
                        Academic Status
                      </span>
                      <div className="relative p-1 rounded-sm border border-light-outline-variant/60 bg-soft-white shadow-sm">
                        <img
                          src={PROFILE.collegeLogos.mark}
                          alt="Narula Institute of Technology Logo"
                          className="h-5 w-auto object-contain rounded-sm"
                        />
                      </div>
                    </div>
                    <p className="font-body text-title-md text-light-on-surface">
                      {PROFILE.academicStatus.institution}
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {PROFILE.academicStatus.programShort}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <p className="font-body text-body-md text-light-on-surface font-semibold">
                        {PROFILE.academicStatus.yearSemester}
                      </p>
                      <span className="font-mono text-[9px] uppercase font-bold text-light-primary px-1.5 py-0.5 rounded-full bg-burnt-orange/10 border border-burnt-orange/30">
                        Sem 6/8
                      </span>
                    </div>
                    <div className="w-full h-1 rounded-full bg-light-outline-variant/60 overflow-hidden mt-0.5">
                      <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-burnt-orange to-bright-orange" />
                    </div>
                  </div>
                </div>

                {/* Featured Project 3D Perspective Depth Card Deck (translateZ(56px)) */}
                <div
                  className="transition-transform duration-300 ease-out"
                  style={{
                    transform: `translate3d(${(parallax.x * 24).toFixed(1)}px, ${(parallax.y * 14).toFixed(1)}px, 56px)`,
                  }}
                >
                  <div
                    onMouseEnter={() => setIsCarouselPaused(true)}
                    onMouseLeave={() => setIsCarouselPaused(false)}
                    onFocusCapture={() => setIsCarouselPaused(true)}
                    onBlurCapture={() => setIsCarouselPaused(false)}
                    className="relative rounded-lg bg-soft-white border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm shadow-[0_34px_60px_-14px_rgba(8,8,8,0.34)] animate-float-3d-reverse"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-body text-label-sm uppercase text-light-primary">
                          Featured Project
                        </span>
                        <span className="font-mono text-[10px] text-light-on-surface-variant">
                          {FLAGSHIP_PROJECTS[featuredIndex].number}/0{FLAGSHIP_PROJECTS.length}
                        </span>
                      </div>
                      <div
                        className="flex items-center gap-1.5"
                        role="tablist"
                        aria-label="Preview flagship projects"
                      >
                        {FLAGSHIP_PROJECTS.map((proj, idx) => {
                          const isActive = idx === featuredIndex;
                          return (
                            <button
                              key={proj.slug}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              aria-label={`Preview ${proj.name}`}
                              onClick={() => setFeaturedIndex(idx)}
                              className={cn(
                                'relative h-2 rounded-full overflow-hidden transition-all duration-300',
                                isActive
                                  ? 'w-6 bg-light-outline-variant'
                                  : 'w-2 bg-light-outline-variant hover:bg-light-outline'
                              )}
                            >
                              {isActive && (
                                <span
                                  key={`fill-${featuredIndex}-${isCarouselPaused ? 'p' : 'r'}`}
                                  className={cn(
                                    'absolute inset-0 bg-burnt-orange origin-left rounded-full',
                                    !isCarouselPaused && 'animate-carousel-fill'
                                  )}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* True 3D Depth Stack Carousel — visible peeking cards for tactile physical depth */}
                    <div
                      className="relative h-[206px]"
                      style={{ perspective: '900px' }}
                    >
                      {FLAGSHIP_PROJECTS.map((proj, idx) => {
                        const isActiveSlide = idx === featuredIndex;
                        const rel =
                          (idx - featuredIndex + FLAGSHIP_PROJECTS.length) %
                          FLAGSHIP_PROJECTS.length;
                        const transform = isActiveSlide
                          ? 'translate3d(0, 0, 0px) rotateY(0deg) scale(1)'
                          : rel === 1
                            ? 'translate3d(16px, -7px, -44px) rotateY(-12deg) rotateZ(2.5deg) scale(0.93)'
                            : 'translate3d(-14px, 6px, -70px) rotateY(14deg) rotateZ(-2.5deg) scale(0.88)';
                        return (
                          <div
                            key={proj.slug}
                            aria-hidden={!isActiveSlide}
                            className={cn(
                              'absolute inset-0 flex flex-col justify-between gap-gutter-sm rounded-sm bg-soft-white border transition-all duration-[640ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
                              isActiveSlide
                                ? 'opacity-100 z-20 pointer-events-auto border-transparent'
                                : rel === 1
                                  ? 'opacity-35 z-10 pointer-events-none border-light-outline-variant shadow-md'
                                  : 'opacity-15 z-0 pointer-events-none border-light-outline-variant'
                            )}
                            style={{ transform }}
                          >
                            <div className="relative overflow-hidden rounded-sm">
                              <img
                                src={proj.image}
                                alt={proj.imageAlt}
                                className="w-full h-24 object-cover rounded-sm"
                              />
                              <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-sm bg-deep-black/80 text-soft-white font-mono text-[9px] uppercase tracking-wider backdrop-blur-sm">
                                {proj.number}
                              </span>
                            </div>
                            <div>
                              <h2 className="font-headline text-headline-md text-light-on-surface leading-tight">
                                {proj.name}
                              </h2>
                              <p className="font-body text-body-md text-light-on-surface-variant truncate">
                                {proj.slug === 'svasthnexis'
                                  ? 'Unified Healthcare Ecosystem'
                                  : proj.subtitle}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Link
                                to={proj.route}
                                tabIndex={isActiveSlide ? 0 : -1}
                                className="group flex-1 whitespace-nowrap inline-flex items-center justify-between px-3.5 py-gutter-sm rounded-full bg-deep-black text-soft-white font-body text-label-sm uppercase hover:bg-burnt-orange hover:text-on-burnt-orange transition-colors duration-state-change"
                              >
                                <span>Explore</span>
                                <ArrowUpRight
                                  className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-state-change"
                                  aria-hidden="true"
                                />
                              </Link>
                              <button
                                type="button"
                                tabIndex={isActiveSlide ? 0 : -1}
                                onClick={() => stepCarousel(-1)}
                                aria-label="Previous flagship project"
                                className="w-8 h-8 rounded-full border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:bg-deep-black hover:text-soft-white hover:border-deep-black transition-colors shrink-0"
                              >
                                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                tabIndex={isActiveSlide ? 0 : -1}
                                onClick={() => stepCarousel(1)}
                                aria-label="Next flagship project"
                                className="w-8 h-8 rounded-full border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:bg-deep-black hover:text-soft-white hover:border-deep-black transition-colors shrink-0"
                              >
                                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
