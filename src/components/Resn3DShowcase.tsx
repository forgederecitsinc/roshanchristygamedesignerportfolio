import { useEffect, useRef } from 'react';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function rotatePoint(p: Vec3, ax: number, ay: number, az: number): Vec3 {
  const cx = Math.cos(ax);
  const sx = Math.sin(ax);
  const y1 = p.y * cx - p.z * sx;
  const z1 = p.y * sx + p.z * cx;

  const cy = Math.cos(ay);
  const sy = Math.sin(ay);
  const x2 = p.x * cy + z1 * sy;
  const z2 = -p.x * sy + z1 * cy;

  const cz = Math.cos(az);
  const sz = Math.sin(az);
  return {
    x: x2 * cz - y1 * sz,
    y: x2 * sz + y1 * cz,
    z: z2,
  };
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

/**
 * Interactive 3D Saturn rendered on HTML5 Canvas:
 * - Pre-baked latitudinal gas-giant atmospheric bands & subtle storm eddies
 * - Multi-band ring system (C, B, Cassini Division, A rings) with true front/back
 *   3D occlusion around the planet sphere
 * - Orbiting Titan moon + warm golden atmospheric halo
 * - Reacts smoothly to pointer movement and page scroll
 */
export function Resn3DShowcase() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Pre-generate Saturn's banded atmosphere texture (256 x 128)
    const texW = 256;
    const texH = 128;
    const texData = new Uint8ClampedArray(texW * texH * 4);

    for (let y = 0; y < texH; y++) {
      const v = y / texH; // 0 north pole -> 1 south pole
      const lat = (v - 0.5) * Math.PI;
      const absLat = Math.abs(v - 0.5) * 2;
      for (let x = 0; x < texW; x++) {
        const u = x / texW;
        const idx = (y * texW + x) * 4;

        const theta = u * Math.PI * 2;
        const swirl =
          smoothNoise(Math.cos(theta) * 2.0 + 3.1, Math.sin(theta) * 2.0 + v * 12.0) * 0.04;
        const bandPhase = (v + swirl) * Math.PI;

        // Multi-frequency golden-cream atmospheric bands
        const b1 = Math.sin(bandPhase * 10);
        const b2 = Math.cos(bandPhase * 22) * 0.45;
        const b3 = Math.sin(bandPhase * 38) * 0.2;
        const band = b1 * 0.5 + b2 + b3;

        // Warm butterscotch / pale gold / cream palette
        let r = 216 + band * 24 - absLat * 34;
        let g = 188 + band * 22 - absLat * 28;
        let b = 136 + band * 18 - absLat * 14;

        // Subtle polar darkening (hexagonal north polar region tint)
        if (absLat > 0.78) {
          const pFade = (absLat - 0.78) / 0.22;
          r -= pFade * 36;
          g -= pFade * 22;
          b += pFade * 6;
        }

        // Subtle equatorial bright zone
        if (Math.abs(lat) < 0.18) {
          const eq = 1 - Math.abs(lat) / 0.18;
          r += eq * 14;
          g += eq * 12;
          b += eq * 10;
        }

        texData[idx] = Math.max(0, Math.min(255, r));
        texData[idx + 1] = Math.max(0, Math.min(255, g));
        texData[idx + 2] = Math.max(0, Math.min(255, b));
        texData[idx + 3] = 255;
      }
    }

    let width = 0;
    let height = 0;
    let raf = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let scrollAngle = 0;

    const sphereCanvas = document.createElement('canvas');
    const sphereCtx = sphereCanvas.getContext('2d');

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
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetPointerX = Math.max(-1.2, Math.min(1.2, nx));
      targetPointerY = Math.max(-1.2, Math.min(1.2, ny));
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollAngle = (window.scrollY / maxScroll) * Math.PI * 2.5;
    };

    const lightDir = (() => {
      const l = { x: -0.5, y: -0.4, z: 0.77 };
      const len = Math.hypot(l.x, l.y, l.z);
      return { x: l.x / len, y: l.y / len, z: l.z / len };
    })();

    // Ring band definitions: inner radius, outer radius (in planet radii), color
    const RING_BANDS = [
      { rIn: 1.24, rOut: 1.44, r: 190, g: 168, b: 130, a: 0.26 }, // C Ring (faint)
      { rIn: 1.45, rOut: 1.86, r: 226, g: 204, b: 160, a: 0.72 }, // B Ring (bright)
      // Cassini Division gap: 1.86 -> 1.96
      { rIn: 1.96, rOut: 2.26, r: 208, g: 186, b: 146, a: 0.52 }, // A Ring
      { rIn: 2.30, rOut: 2.34, r: 220, g: 200, b: 165, a: 0.25 }, // F Ring
    ];

    const renderFrame = (now: number) => {
      const t = prefersReduced ? 0 : now * 0.00035;
      smoothPointerX += (targetPointerX - smoothPointerX) * 0.08;
      smoothPointerY += (targetPointerY - smoothPointerY) * 0.08;

      const spinLon = t * 0.9 + smoothPointerX * 0.7 + scrollAngle * 0.7;
      const tiltX = 0.44 + smoothPointerY * 0.28; // Saturn ~26.7° tilt
      const tiltZ = -0.22 + smoothPointerX * 0.14;

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.max(40, Math.min(width, height) * 0.235);
      const isDark = document.documentElement.classList.contains('dark');
      const fov = 3.8;

      const project = (v: Vec3) => {
        const scale = fov / (fov - v.z);
        return {
          x: cx + v.x * radius * scale,
          y: cy + v.y * radius * scale,
          z: v.z,
        };
      };

      // Subtle warm golden atmospheric halo
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.65);
      halo.addColorStop(0, isDark ? 'rgba(229, 193, 123, 0.18)' : 'rgba(202, 162, 92, 0.15)');
      halo.addColorStop(1, 'rgba(229, 193, 123, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // Helper to draw either back half (z < 0) or front half (z >= 0) of Saturn's rings
      const drawRingHalf = (front: boolean) => {
        const segs = 96;
        for (const band of RING_BANDS) {
          for (let i = 0; i < segs; i++) {
            const a0 = (i / segs) * Math.PI * 2;
            const a1 = ((i + 1) / segs) * Math.PI * 2;
            const aMid = (a0 + a1) * 0.5;

            const pMid = rotatePoint(
              { x: Math.cos(aMid) * band.rIn, y: 0, z: Math.sin(aMid) * band.rIn },
              tiltX,
              0,
              tiltZ
            );
            if (front ? pMid.z < 0 : pMid.z >= 0) continue;

            const p0In = project(
              rotatePoint({ x: Math.cos(a0) * band.rIn, y: 0, z: Math.sin(a0) * band.rIn }, tiltX, 0, tiltZ)
            );
            const p1In = project(
              rotatePoint({ x: Math.cos(a1) * band.rIn, y: 0, z: Math.sin(a1) * band.rIn }, tiltX, 0, tiltZ)
            );
            const p1Out = project(
              rotatePoint({ x: Math.cos(a1) * band.rOut, y: 0, z: Math.sin(a1) * band.rOut }, tiltX, 0, tiltZ)
            );
            const p0Out = project(
              rotatePoint({ x: Math.cos(a0) * band.rOut, y: 0, z: Math.sin(a0) * band.rOut }, tiltX, 0, tiltZ)
            );

            // Subtle directional shading across the ring
            const shade = 0.78 + 0.22 * Math.cos(aMid + 0.8);
            const alpha = isDark ? band.a : band.a * 0.88;

            ctx.beginPath();
            ctx.moveTo(p0In.x, p0In.y);
            ctx.lineTo(p1In.x, p1In.y);
            ctx.lineTo(p1Out.x, p1Out.y);
            ctx.lineTo(p0Out.x, p0Out.y);
            ctx.closePath();
            ctx.fillStyle = `rgba(${Math.round(band.r * shade)}, ${Math.round(band.g * shade)}, ${Math.round(band.b * shade)}, ${alpha})`;
            ctx.fill();
          }
        }
      };

      // Titan moon position
      const titanPos = rotatePoint(
        { x: Math.cos(t * 1.3) * 2.55, y: 0, z: Math.sin(t * 1.3) * 2.55 },
        tiltX + 0.08,
        0,
        tiltZ - 0.06
      );
      const titanProj = project(titanPos);

      // 1. Draw back half of rings & Titan if behind Saturn
      drawRingHalf(false);
      if (titanPos.z < 0) {
        ctx.beginPath();
        ctx.arc(titanProj.x, titanProj.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? 'rgba(229, 193, 123, 0.75)' : 'rgba(161, 128, 72, 0.8)';
        ctx.fill();
      }

      // 2. Rasterize Saturn sphere
      const size = Math.max(2, Math.ceil(radius * 2));
      if (sphereCtx) {
        if (sphereCanvas.width !== size || sphereCanvas.height !== size) {
          sphereCanvas.width = size;
          sphereCanvas.height = size;
        }
        const img = sphereCtx.createImageData(size, size);
        const data = img.data;
        const rPx = size / 2;
        const cosTilt = Math.cos(tiltX);
        const sinTilt = Math.sin(tiltX);

        for (let py = 0; py < size; py++) {
          const ny = (py - rPx) / rPx;
          const ny2 = ny * ny;
          for (let px = 0; px < size; px++) {
            const nx = (px - rPx) / rPx;
            const d2 = nx * nx + ny2;
            if (d2 > 1) continue;

            const nz = Math.sqrt(1 - d2);
            const ry = ny * cosTilt - nz * sinTilt;
            const rz = ny * sinTilt + nz * cosTilt;
            const rx = nx;

            const lon = Math.atan2(rx, rz) + spinLon;
            const lat = Math.asin(Math.max(-1, Math.min(1, ry)));
            const u = ((lon / (Math.PI * 2)) % 1 + 1) % 1;
            const v = lat / Math.PI + 0.5;

            const tx = Math.min(texW - 1, Math.floor(u * texW));
            const ty = Math.min(texH - 1, Math.floor(v * texH));
            const tIdx = (ty * texW + tx) * 4;

            const dot = nx * lightDir.x + ny * lightDir.y + nz * lightDir.z;
            const diffuse = Math.max(0.14, Math.min(1.06, 0.28 + Math.max(0, dot) * 0.84));
            const rim = Math.pow(1 - nz, 3.0) * 0.35 * Math.max(0.2, dot + 0.4);

            const outIdx = (py * size + px) * 4;
            data[outIdx] = Math.min(255, texData[tIdx] * diffuse + 240 * rim);
            data[outIdx + 1] = Math.min(255, texData[tIdx + 1] * diffuse + 210 * rim);
            data[outIdx + 2] = Math.min(255, texData[tIdx + 2] * diffuse + 150 * rim);
            data[outIdx + 3] = d2 > 0.96 ? Math.max(0, (1 - d2) / 0.04) * 255 : 255;
          }
        }
        sphereCtx.putImageData(img, 0, 0);
        ctx.drawImage(sphereCanvas, cx - rPx, cy - rPx);
      }

      // 3. Draw front half of rings & Titan if in front of Saturn
      drawRingHalf(true);
      if (titanPos.z >= 0) {
        ctx.beginPath();
        ctx.arc(titanProj.x, titanProj.y, 3.4, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? '#E5C17B' : '#A17C38';
        ctx.fill();
      }

      if (!prefersReduced) {
        raf = requestAnimationFrame(renderFrame);
      }
    };

    resize();
    onScroll();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    raf = requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="relative h-72 w-full sm:h-96">
      <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
      <div className="pointer-events-none absolute right-2 bottom-2 flex items-center gap-2 font-mono text-[10px] tracking-widest text-zinc-400 uppercase dark:text-zinc-500">
        <span className="h-1.5 w-1.5 rounded-full bg-[#E5C17B]" />
        <span>Saturn · Interactive 3D</span>
      </div>
    </div>
  );
}
