import { useEffect, useRef, useState } from 'react';

/**
 * Garcy / Ingrassia-inspired lerped cursor follower on desktop pointers.
 * Expands smoothly when hovering interactive elements or draggable galleries.
 */
export function MagneticCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReduced || !finePointer) return;

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let scale = 1;
    let targetScale = 1;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const dragEl = target?.closest('[data-cursor="drag"]');
      const interactive = target?.closest('a, button, [role="button"]');
      if (dragEl) {
        targetScale = 2.4;
        setLabel('DRAG');
      } else if (interactive) {
        targetScale = 1.75;
        setLabel('');
      } else {
        targetScale = 1;
        setLabel('');
      }
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      scale += (targetScale - scale) * 0.18;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-50 hidden h-7 w-7 items-center justify-center rounded-full border border-zinc-900/40 bg-zinc-900/[0.04] backdrop-blur-[1px] transition-opacity duration-200 will-change-transform md:flex dark:border-white/40 dark:bg-white/[0.06]"
    >
      {label && (
        <span className="font-mono text-[6px] font-bold tracking-widest text-zinc-950 uppercase dark:text-white">
          {label}
        </span>
      )}
    </div>
  );
}
