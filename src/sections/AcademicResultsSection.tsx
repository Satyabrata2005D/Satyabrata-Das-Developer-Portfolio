import { Lock, LockOpen, RotateCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  Academic3DBackdrop,
  BoardCard3D,
  IvoryCube3D,
  MiniGaugeRing,
  SemesterCard3D,
  SgpaBarChart3D,
} from '../components/AcademicResults3DEffects';
import { AnimatedScore, Reveal } from '../components/Motion';
import {
  BOARD_RECORDS,
  MASKED_IDENTIFIERS,
  SEMESTER_RECORDS,
} from '../data/education';
import { PROFILE } from '../data/profile';
import { cn } from '../lib/utils';

interface AcademicResultsSectionProps {
  onOpenDocument: (documentId: string) => void;
}

export function AcademicResultsSection({
  onOpenDocument,
}: AcademicResultsSectionProps) {
  const [showIds, setShowIds] = useState(false);
  const [activeWaveIndex, setActiveWaveIndex] = useState(2); // Peak Sem 03 initial spotlight
  const [isWavePaused, setIsWavePaused] = useState(false);
  const [flippedSems, setFlippedSems] = useState<Record<string, boolean>>({});
  const [flippedBoards, setFlippedBoards] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isWavePaused) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveWaveIndex((prev) => (prev + 1) % 4);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isWavePaused]);

  const boardPercent = (id: string) =>
    id === 'class-10' ? 73.29 : id === 'class-12' ? 71.6 : undefined;

  const verifiedSems = SEMESTER_RECORDS.filter((s) => s.status === 'verified');
  const allFlipped =
    verifiedSems.every((s) => flippedSems[s.id]) &&
    BOARD_RECORDS.every((b) => flippedBoards[b.id]);

  function toggleAll3D() {
    const next = !allFlipped;
    const semIds = verifiedSems.map((s) => s.id);
    const boardIds = BOARD_RECORDS.map((b) => b.id);
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setFlippedSems(Object.fromEntries(semIds.map((id) => [id, next])));
      setFlippedBoards(Object.fromEntries(boardIds.map((id) => [id, next])));
      return;
    }
    semIds.forEach((id, i) => {
      window.setTimeout(() => {
        setFlippedSems((prev) => ({ ...prev, [id]: next }));
      }, i * 85);
    });
    boardIds.forEach((id, i) => {
      window.setTimeout(() => {
        setFlippedBoards((prev) => ({ ...prev, [id]: next }));
      }, (semIds.length + i) * 75);
    });
  }

  return (
    <section
      id="academic-results"
      className="relative overflow-hidden bg-warm-ivory text-light-on-surface py-section-sm lg:py-20 px-page-margin-mobile lg:px-page-margin-desktop border-t border-light-outline-variant"
    >
      {/* Top animated laser hairline seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-light-outline-variant beam-line z-20"
      />

      {/* Light-mode 3D rotating terracotta octahedron + floating constellation lattice */}
      <Academic3DBackdrop />

      {/* Light-mode receding 3D architectural floor grid */}
      <div aria-hidden="true" className="ivory-perspective-grid z-0 opacity-65" />

      {/* Subtle warm radial glow behind header */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-12 w-96 h-96 rounded-full bg-burnt-orange/10 blur-[100px] animate-orb-wander-alt z-0"
      />

      {/* Floating frosted ivory 3D cube accents */}
      <IvoryCube3D
        size={44}
        className="hidden xl:block absolute right-[3.5%] top-[8.5%] z-[4] opacity-95"
      />
      <IvoryCube3D
        size={28}
        className="hidden xl:block absolute left-[2.8%] bottom-[12%] z-[4] opacity-85"
      />

      <div className="relative z-10 portfolio-container flex flex-col gap-gutter-md lg:gap-gutter-lg">
        {/* Header */}
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div>
              <span className="inline-flex items-center gap-2 font-body text-label-sm uppercase text-light-primary">
                <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
                <span className="lg:hidden">Academic Performance</span>
                <span className="hidden lg:inline">Verified Records</span>
              </span>
              <h2 className="font-headline text-display-lg-mobile lg:text-display-lg uppercase text-light-on-surface ivory-headline-3d mt-gutter-xs lg:mt-0">
                <span className="lg:hidden">Semesters &amp; Board Results.</span>
                <span className="hidden lg:inline">Academic Performance.</span>
              </h2>
              <p className="hidden lg:block font-body text-body-lg text-light-on-surface-variant">
                An overview of my academic journey and semester-wise performance.
                Flip any card in 3D for verified subjects or open the PDF.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 lg:gap-3 shrink-0">
              {/* Elevated 3D CGPA Medallion */}
              <div className="hidden lg:flex relative rounded-xl p-[1.5px] overflow-hidden shadow-[0_14px_30px_-14px_rgba(179,42,0,0.34)]">
                <div aria-hidden="true" className="ivory-conic-rim absolute -inset-[80%] opacity-95" />
                <div className="relative rounded-[11px] bg-soft-white px-gutter-md py-2 flex items-center gap-3">
                  <div className="relative flex items-center justify-center">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-1 rounded-full border border-dashed border-burnt-orange/45 animate-spin"
                      style={{ animationDuration: '14s' }}
                    />
                    <MiniGaugeRing
                      percent={parseFloat(PROFILE.academicStatus.cgpa) * 10}
                      size={40}
                      stroke={3.5}
                      highlight
                      centerText="78%"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-light-on-surface-variant">
                      Supplied CGPA
                    </span>
                    <span className="font-headline text-headline-md leading-none text-light-primary tabular-nums">
                      <AnimatedScore
                        value={parseFloat(PROFILE.academicStatus.cgpa)}
                        decimals={1}
                        suffix=" / 10"
                      />
                    </span>
                  </div>
                </div>
              </div>

              {/* Flip All 3D domino toggle (desktop) */}
              <button
                type="button"
                onClick={toggleAll3D}
                aria-pressed={allFlipped}
                className={cn(
                  'hidden lg:inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full border font-body text-label-sm uppercase transition-all duration-state-change shadow-sm',
                  allFlipped
                    ? 'bg-burnt-orange text-deep-black border-burnt-orange hover:bg-bright-orange'
                    : 'bg-soft-white border-light-primary/60 text-light-primary hover:bg-burnt-orange hover:text-deep-black hover:border-burnt-orange'
                )}
              >
                <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{allFlipped ? 'Reset 3D Cards' : 'Flip All 3D'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowIds((prev) => !prev)}
                aria-pressed={showIds}
                className={cn(
                  'inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full border font-body text-label-sm uppercase transition-all duration-state-change shadow-sm',
                  showIds
                    ? 'bg-deep-black text-soft-white border-deep-black hover:bg-light-primary hover:border-light-primary'
                    : 'bg-soft-white border-light-on-surface text-light-on-surface hover:bg-light-on-surface hover:text-warm-ivory'
                )}
              >
                {showIds ? (
                  <LockOpen className="w-3.5 h-3.5 text-orange-glow" aria-hidden="true" />
                ) : (
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {showIds
                    ? 'Student IDs: Visible'
                    : 'Student IDs: Hidden (Default)'}
                </span>
              </button>
            </div>
          </div>
        </Reveal>

        {/* Optional Academic Identifiers vault strip — hidden by default for privacy */}
        {showIds && (
          <div className="relative rounded-xl p-[1.5px] overflow-hidden shadow-[0_16px_36px_-16px_rgba(8,8,8,0.18)] animate-hero-enter">
            <div aria-hidden="true" className="ivory-conic-rim absolute -inset-[55%] opacity-85" />
            <div className="relative rounded-[11px] bg-soft-white p-gutter-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs font-body">
              <div>
                <span className="uppercase text-light-primary font-bold block">
                  Student ID
                </span>
                <span className="tabular-nums font-semibold text-light-on-surface">
                  {MASKED_IDENTIFIERS.collegeStudentId}
                </span>
              </div>
              <div>
                <span className="uppercase text-light-primary font-bold block">
                  University Roll No.
                </span>
                <span className="tabular-nums font-semibold text-light-on-surface">
                  {MASKED_IDENTIFIERS.universityRoll}
                </span>
              </div>
              <div>
                <span className="uppercase text-light-primary font-bold block">
                  University Reg. No.
                </span>
                <span className="tabular-nums font-semibold text-light-on-surface">
                  {MASKED_IDENTIFIERS.universityReg}
                </span>
              </div>
              <div>
                <span className="uppercase text-light-primary font-bold block">
                  Class 10 (WBBSE)
                </span>
                <span className="tabular-nums font-semibold text-light-on-surface">
                  {MASKED_IDENTIFIERS.class10Roll}
                </span>
              </div>
              <div>
                <span className="uppercase text-light-primary font-bold block">
                  Class 12 (WBCHSE)
                </span>
                <span className="tabular-nums font-semibold text-light-on-surface">
                  {MASKED_IDENTIFIERS.class12Roll}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Full-Width Interactive 3D Isometric SGPA Trajectory Stage (desktop + mobile) */}
        <Reveal delayMs={60}>
          <SgpaBarChart3D
            records={SEMESTER_RECORDS}
            activeIdx={activeWaveIndex}
            onSelectBar={(idx) => {
              if (idx < 4) {
                setIsWavePaused(true);
                setActiveWaveIndex(idx);
              }
            }}
          />
        </Reveal>

        {/* Mobile compact 2x2 grid matching satyabrata._portfolio_mobile/screen.png */}
        <div className="lg:hidden flex flex-col gap-gutter-md">
          <div className="grid grid-cols-2 gap-gutter-sm">
            {verifiedSems.map((sem) => {
              const num = sem.sgpa ? parseFloat(sem.sgpa) : 0;
              return (
                <button
                  key={sem.label}
                  type="button"
                  onClick={() => sem.documentId && onOpenDocument(sem.documentId)}
                  className={cn(
                    'text-left rounded-md bg-soft-white border p-gutter-md transition-all duration-state-change shadow-sm flex items-start justify-between gap-2',
                    sem.highlight
                      ? 'border-burnt-orange/70 shadow-[0_10px_20px_-10px_rgba(244,81,38,0.28)]'
                      : 'border-light-outline-variant hover:border-light-primary'
                  )}
                >
                  <div className="min-w-0">
                    <span className="font-body text-label-sm uppercase text-light-on-surface-variant block">
                      {sem.mobileLabel}
                    </span>
                    <p
                      className={cn(
                        'font-headline text-[26px] leading-tight tabular-nums mt-0.5',
                        sem.highlight ? 'text-light-primary' : 'text-light-on-surface'
                      )}
                    >
                      {num.toFixed(2)}
                    </p>
                    <span className="font-mono text-[9px] uppercase text-light-on-surface-variant/80 block">
                      SGPA
                    </span>
                  </div>
                  <MiniGaugeRing
                    percent={num * 10}
                    size={38}
                    stroke={3.5}
                    highlight={sem.highlight}
                    centerText={`${Math.round(num * 10)}%`}
                  />
                </button>
              );
            })}
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Sem 05: Pending Verification • Class 10: 73.29% • Class 12: 71.6%
          </p>
          <div className="flex flex-col gap-gutter-sm">
            {BOARD_RECORDS.map((board) => (
              <button
                key={board.id}
                type="button"
                onClick={() => onOpenDocument(board.documentId)}
                className="w-full flex items-center justify-between gap-2 rounded-md bg-soft-white border border-light-outline-variant px-gutter-md py-gutter-sm text-left hover:border-light-primary transition-colors duration-state-change shadow-sm"
              >
                <div className="min-w-0">
                  <span className="font-body text-label-sm uppercase text-light-primary block">
                    {board.eyebrow}
                  </span>
                  <span className="font-headline text-[22px] leading-tight text-light-on-surface block">
                    {board.title}
                  </span>
                </div>
                <span className="px-gutter-sm py-1 rounded-full bg-deep-black text-soft-white font-body text-[11px] font-bold uppercase shrink-0">
                  {board.buttonLabel}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Desktop 5-column 3D Flip Semester Cards + 3-column 3D Flip Board/Transcript Cards */}
        <div className="hidden lg:flex flex-col gap-gutter-lg">
          <div className="grid grid-cols-5 gap-gutter-md items-stretch">
            {SEMESTER_RECORDS.map((sem, idx) => (
              <Reveal key={sem.label} delayMs={idx * 65} className="h-full">
                <SemesterCard3D
                  label={sem.label}
                  sgpa={sem.sgpa}
                  subtitle={sem.subtitle}
                  credits={sem.credits}
                  creditPoints={sem.creditPoints}
                  publishedDate={sem.publishedDate}
                  subjects={sem.subjects}
                  highlight={sem.highlight}
                  pending={sem.status !== 'verified'}
                  index={idx}
                  isActiveWave={idx === activeWaveIndex}
                  isFlipped={Boolean(flippedSems[sem.id])}
                  onToggleFlip={() =>
                    setFlippedSems((prev) => ({ ...prev, [sem.id]: !prev[sem.id] }))
                  }
                  onOpen={() => sem.documentId && onOpenDocument(sem.documentId)}
                  onHoverChange={(hovering) => {
                    setIsWavePaused(hovering);
                    if (hovering && idx < 4) setActiveWaveIndex(idx);
                  }}
                />
              </Reveal>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-gutter-lg items-stretch">
            {BOARD_RECORDS.map((board, idx) => (
              <Reveal key={board.id} delayMs={idx * 80} className="h-full">
                <BoardCard3D
                  eyebrow={board.eyebrow}
                  title={board.title}
                  subtitle={board.subtitle}
                  buttonLabel={board.buttonLabel}
                  percent={boardPercent(board.id)}
                  subjects={board.subjects}
                  isFlipped={Boolean(flippedBoards[board.id])}
                  onToggleFlip={() =>
                    setFlippedBoards((prev) => ({ ...prev, [board.id]: !prev[board.id] }))
                  }
                  onOpen={() => onOpenDocument(board.documentId)}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
