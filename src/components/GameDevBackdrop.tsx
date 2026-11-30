import { useEffect, useRef } from 'react';

/**
 * Minimal architectural backdrop:
 * - Subtle coordinate dot matrix
 * - Smooth cursor-reactive ambient radial spotlight
 * - Scroll-scrubbed 3D spatial wireframe horizon floor
 */
export function GameDevBackdrop() {
  const spotlightRef = useRef<HTMLDivElement>(null);
  const gridCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let curX = targetX;
    let curY = targetY;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;

      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${(curX - 320).toFixed(1)}px, ${(curY - 320).toFixed(1)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const canvas = gridCanvasRef.current;
    if (!canvas) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    if (prefersReduced || !isDesktop) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let curScroll = window.scrollY;
    let targetScroll = window.scrollY;
    let curMouseX = 0;
    let targetMouseX = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = Math.round(window.innerHeight * 0.38);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onScroll = () => {
      targetScroll = window.scrollY;
    };

    const onMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    };

    const render = () => {
      curScroll += (targetScroll - curScroll) * 0.085;
      curMouseX += (targetMouseX - curMouseX) * 0.06;

      ctx.clearRect(0, 0, w, h);

      const isDark = document.documentElement.classList.contains('dark');
      const rgb = isDark ? '148, 163, 184' : '113, 113, 122';

      const horizonY = 12;
      const vanishX = w * 0.5 + curMouseX * 80;
      const numRays = 16;
      const spread = w * 1.4;

      for (let i = -numRays; i <= numRays; i++) {
        const bottomX = vanishX + (i / numRays) * spread;
        const grad = ctx.createLinearGradient(vanishX, horizonY, bottomX, h);
        grad.addColorStop(0, `rgba(${rgb}, 0)`);
        grad.addColorStop(0.4, `rgba(${rgb}, 0.04)`);
        grad.addColorStop(1, `rgba(${rgb}, 0.09)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(vanishX, horizonY);
        ctx.lineTo(bottomX, h);
        ctx.stroke();
      }

      const rows = 9;
      const phase = ((curScroll * 0.0025) % 1 + 1) % 1;
      for (let r = 0; r < rows; r++) {
        const t = (r + phase) / rows;
        const depthY = horizonY + t * t * (h - horizonY);
        const alpha = Math.min(0.1, t * 0.1);
        ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, depthY);
        ctx.lineTo(w, depthY);
        ctx.stroke();
      }

      raf = requestAnimationFrame(render);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* Subtle architectural coordinate dot matrix */}
      <div
        className="absolute inset-0 opacity-[0.22] dark:opacity-[0.14]"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(113, 113, 122, 0.4) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Smooth cursor-reactive ambient spotlight */}
      <div
        ref={spotlightRef}
        className="hidden h-[640px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.06)_0%,transparent_65%)] blur-2xl will-change-transform md:block dark:bg-[radial-gradient(circle,rgba(59,130,246,0.08)_0%,transparent_65%)]"
      />

      {/* Scroll-scrubbed 3D spatial wireframe floor */}
      <canvas
        ref={gridCanvasRef}
        className="absolute inset-x-0 bottom-0 hidden h-[38vh] w-full md:block"
      />
    </div>
  );
}
