import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseAngle: number;
  ringOffset: number;
  size: number;
  alpha: number;
}

/**
 * Ingrassia-inspired interactive particle metamorphosis canvas:
 * - Renders a living, morphing particle ring/constellation that breathes over time
 * - Particles react organically to pointer velocity & proximity with spring return
 * - Adapts seamlessly to Light & Dark mode and respects prefers-reduced-motion
 */
export function ParticleFieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;

    const COUNT = 150;
    const particles: Particle[] = Array.from({ length: COUNT }, (_, i) => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      baseAngle: (i / COUNT) * Math.PI * 2,
      ringOffset: (Math.random() - 0.5) * 44,
      size: 1.1 + Math.random() * 1.6,
      alpha: 0.3 + Math.random() * 0.55,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const r = Math.min(width, height) * 0.34;
      for (const p of particles) {
        if (p.x === 0 && p.y === 0) {
          p.x = cx + Math.cos(p.baseAngle) * (r + p.ringOffset);
          p.y = cy + Math.sin(p.baseAngle) * (r + p.ringOffset);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      pointerActive =
        pointerX >= 0 && pointerX <= rect.width && pointerY >= 0 && pointerY <= rect.height;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const render = (now: number) => {
      const t = prefersReduced ? 0 : now * 0.0007;
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains('dark');
      const cx = width * 0.5;
      const cy = height * 0.5;
      const baseRadius = Math.min(width, height) * 0.33;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        // Morphing harmonic silhouette ("Speed. Change. Evolution.")
        const wave =
          Math.sin(p.baseAngle * 3 + t * 1.4) * 16 +
          Math.cos(p.baseAngle * 5 - t * 1.1) * 9;
        const targetR = baseRadius + p.ringOffset + wave;
        const angle = p.baseAngle + t * 0.18;
        const tx = cx + Math.cos(angle) * targetR;
        const ty = cy + Math.sin(angle) * targetR * 0.88;

        // Spring toward morphing target
        p.vx += (tx - p.x) * 0.035;
        p.vy += (ty - p.y) * 0.035;

        // Pointer repulsion field
        if (pointerActive && !prefersReduced) {
          const dx = p.x - pointerX;
          const dy = p.y - pointerY;
          const dist = Math.hypot(dx, dy);
          const maxDist = 110;
          if (dist < maxDist && dist > 0.1) {
            const force = ((maxDist - dist) / maxDist) * 2.6;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        p.vx *= 0.86;
        p.vy *= 0.86;
        p.x += p.vx;
        p.y += p.vy;

        // Draw particle
        const speed = Math.hypot(p.vx, p.vy);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + Math.min(1.4, speed * 0.18), 0, Math.PI * 2);
        if (speed > 1.8) {
          ctx.fillStyle = isDark
            ? `rgba(96, 165, 250, ${Math.min(0.95, p.alpha + 0.25)})`
            : `rgba(37, 99, 235, ${Math.min(0.9, p.alpha + 0.2)})`;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(244, 244, 245, ${p.alpha})`
            : `rgba(24, 24, 27, ${p.alpha * 0.85})`;
        }
        ctx.fill();

        // Subtle constellation links to nearby neighbors
        if (i % 2 === 0) {
          const next = particles[(i + 1) % particles.length];
          const d = Math.hypot(next.x - p.x, next.y - p.y);
          if (d < 56) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(next.x, next.y);
            ctx.strokeStyle = isDark
              ? `rgba(255, 255, 255, ${0.12 * (1 - d / 56)})`
              : `rgba(24, 24, 27, ${0.1 * (1 - d / 56)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      if (!prefersReduced) {
        raf = requestAnimationFrame(render);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    raf = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-auto absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
