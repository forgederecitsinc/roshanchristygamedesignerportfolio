import { useRef, useState, type ReactNode } from 'react';

interface Card3DTiltProps {
  children: ReactNode;
  className?: string;
}

/**
 * Refined 3D perspective tilt wrapper with cursor-tracking radial surface sheen.
 * Animates GPU-composited transforms and skips under prefers-reduced-motion.
 */
export function Card3DTilt({ children, className = '' }: Card3DTiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const px = nx - 0.5;
    const py = ny - 0.5;
    const rotateY = px * 5.5;
    const rotateX = -py * 5.5;
    el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -3px, 0)`;
    setGlow({ x: nx * 100, y: ny * 100, active: true });
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
    setGlow((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`relative rounded-2xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-2xl transition-opacity duration-300"
        style={{
          opacity: glow.active ? 1 : 0,
          background: `radial-gradient(380px circle at ${glow.x}% ${glow.y}%, rgba(59, 130, 246, 0.08), transparent 60%)`,
        }}
      />
      {children}
    </div>
  );
}
