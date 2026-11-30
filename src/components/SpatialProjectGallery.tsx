import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { PASTEL_THEME } from '../utils/theme';

interface SpatialProjectGalleryProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  focusedIndex: number | null;
}

/**
 * Garcy.studio-inspired interactive 3D spatial project stage:
 * - Drag horizontally, click prev/next, or click side cards to bring them into focus
 * - Cards fan out in 3D perspective (rotateY, translateZ, scale, opacity)
 * - Includes frosted-glass HUD telemetry counter (01 / N)
 */
export function SpatialProjectGallery({
  projects,
  onSelectProject,
  focusedIndex,
}: SpatialProjectGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  // Clamp active index when filtered list shrinks
  useEffect(() => {
    if (activeIdx >= projects.length && projects.length > 0) {
      setActiveIdx(projects.length - 1);
    }
  }, [projects.length, activeIdx]);

  // Sync with gamepad navigation if active
  useEffect(() => {
    if (focusedIndex !== null && focusedIndex >= 0 && focusedIndex < projects.length) {
      setActiveIdx(focusedIndex);
    }
  }, [focusedIndex, projects.length]);

  if (projects.length === 0) return null;

  const goPrev = () => setActiveIdx((i) => Math.max(0, i - 1));
  const goNext = () => setActiveIdx((i) => Math.min(projects.length - 1, i + 1));

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = e.clientX;
    didDragRef.current = false;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current === null) return;
    const dx = e.clientX - dragStartRef.current;
    if (Math.abs(dx) > 8) didDragRef.current = true;
    setDragOffset(dx);
  };

  const finishDrag = () => {
    if (dragStartRef.current === null) return;
    if (dragOffset < -60) goNext();
    else if (dragOffset > 60) goPrev();
    dragStartRef.current = null;
    setDragOffset(0);
  };

  return (
    <div className="mt-10 select-none">
      {/* 3D Perspective Stage */}
      <div
        data-cursor="drag"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={finishDrag}
        className="relative flex h-[410px] w-full cursor-grab items-center justify-center overflow-hidden active:cursor-grabbing sm:h-[440px]"
        style={{ perspective: '1400px' }}
      >
        {projects.map((project, idx) => {
          const offset = idx - activeIdx + dragOffset / 340;
          const absOffset = Math.abs(offset);
          if (absOffset > 2.6) return null;

          const theme = PASTEL_THEME[project.theme];
          const isCenter = idx === activeIdx;
          const translateX = offset * 290;
          const translateZ = -absOffset * 150;
          const rotateY = Math.max(-32, Math.min(32, -offset * 18));
          const scale = Math.max(0.76, 1 - absOffset * 0.12);
          const opacity = Math.max(0, 1 - absOffset * 0.36);

          return (
            <article
              key={project.id}
              onClick={() => {
                if (didDragRef.current) return;
                if (isCenter) onSelectProject(project);
                else setActiveIdx(idx);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (isCenter) onSelectProject(project);
                  else setActiveIdx(idx);
                }
              }}
              tabIndex={0}
              role="button"
              style={{
                transform: `translate3d(${translateX.toFixed(1)}px, 0, ${translateZ.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                opacity: opacity.toFixed(3),
                zIndex: Math.round(30 - absOffset * 10),
                transition:
                  dragStartRef.current !== null
                    ? 'none'
                    : 'transform 560ms cubic-bezier(0.16, 1, 0.3, 1), opacity 420ms ease',
              }}
              className={`group absolute flex h-[360px] w-[min(86vw,430px)] cursor-pointer flex-col justify-between rounded-2xl border p-7 backdrop-blur-xl sm:h-[385px] sm:p-8 ${
                isCenter
                  ? `${theme.border} bg-white/95 shadow-2xl dark:bg-[#131317]/95 dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]`
                  : 'border-zinc-200/70 bg-white/75 dark:border-white/[0.07] dark:bg-[#111114]/75'
              } ${focusedIndex === idx ? 'ring-2 ring-blue-600' : ''}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${theme.badge}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                    {project.category}
                  </span>
                  <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400 sm:text-3xl">
                  {project.title}
                </h3>
                <p className="mt-1 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  {project.context}
                </p>
                <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {project.overview}
                </p>
              </div>

              <div className="border-t border-zinc-200/70 pt-4 dark:border-white/[0.06]">
                <div className="flex flex-wrap gap-1.5">
                  {project.roles.slice(0, 3).map((role) => (
                    <span
                      key={role}
                      className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400"
                    >
                      {role}
                      <span className="ml-1.5 text-zinc-300 dark:text-zinc-700 last:hidden">·</span>
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1 text-xs font-medium ${theme.accentText}`}>
                    {isCenter ? 'Open case study' : 'Focus project'}
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                  {isCenter && (
                    <span className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
                      Click to inspect
                    </span>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Frosted Glass Telemetry Controls */}
      <div className="mt-4 flex items-center justify-between gap-4 border-t border-zinc-200/80 pt-4 dark:border-white/[0.08]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={activeIdx === 0}
            aria-label="Previous project"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white/80 text-zinc-700 backdrop-blur-sm transition hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-35 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-white/25 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={activeIdx === projects.length - 1}
            aria-label="Next project"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white/80 text-zinc-700 backdrop-blur-sm transition hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-35 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-white/25 dark:hover:text-white"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
          <span className="ml-2 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
            Drag stage or use arrows
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1 sm:flex">
            {projects.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveIdx(i)}
                aria-label={`Select ${p.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === activeIdx
                    ? 'w-6 bg-zinc-950 dark:bg-white'
                    : 'w-1.5 bg-zinc-300 hover:bg-zinc-500 dark:bg-zinc-700 dark:hover:bg-zinc-500'
                }`}
              />
            ))}
          </div>
          <span className="font-mono text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {String(activeIdx + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );
}
