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

// Deterministic pseudo-noise for Martian terrain & craters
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

function fbm(x: number, y: number): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * smoothNoise(x * freq, y * freq);
    freq *= 2.05;
    amp *= 0.5;
  }
  return v;
}

/**
 * Interactive 3D Mars globe rendered on HTML5 Canvas:
 * - Pre-baked equirectangular Martian surface texture (basalt plains, ochre dust,
 *   Valles Marineris canyon scar, craters, and polar ice caps)
 * - Real-time spherical projection with Lambertian terminator shading & dusty rim glow
 * - Tilted 3D orbital rings with Phobos & Deimos moons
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

    // Pre-generate procedural Mars equirectangular texture (256 x 128)
    const texW = 256;
    const texH = 128;
    const texData = new Uint8ClampedArray(texW * texH * 4);

    // Notable craters on Mars
    const craters = [
      { u: 0.28, v: 0.42, r: 0.055 },
      { u: 0.64, v: 0.58, r: 0.07 },
      { u: 0.82, v: 0.36, r: 0.042 },
      { u: 0.45, v: 0.68, r: 0.048 },
      { u: 0.14, v: 0.61, r: 0.036 },
      { u: 0.53, v: 0.31, r: 0.032 },
    ];

    for (let y = 0; y < texH; y++) {
      const v = y / texH;
      const lat = (v - 0.5) * Math.PI;
      const absLat = Math.abs(v - 0.5) * 2; // 0 equator -> 1 poles
      for (let x = 0; x < texW; x++) {
        const u = x / texW;
        const idx = (y * texW + x) * 4;

        // Seamless horizontal wrapping via cylindrical trig mapping
        const theta = u * Math.PI * 2;
        const nx = Math.cos(theta) * 2.2 + 4.1;
        const nz = Math.sin(theta) * 2.2 + 7.3;
        const ny = Math.sin(lat) * 2.6 + 2.5;
        const n = fbm(nx + ny * 0.4, nz + ny * 0.7);
        const detail = fbm(nx * 2.5 + 1.3, nz * 2.5 + ny * 2.0);

        // Base Martian ochre / rust palette
        let r = 178 + (n - 0.5) * 78 + (detail - 0.5) * 26;
        let g = 78 + (n - 0.5) * 46 + (detail - 0.5) * 18;
        let b = 46 + (n - 0.5) * 26 + (detail - 0.5) * 12;

        // Dark basaltic maria (e.g. Syrtis Major-like regions)
        if (n < 0.42) {
          const dark = (0.42 - n) * 2.1;
          r -= dark * 55;
          g -= dark * 28;
          b -= dark * 18;
        }

        // Valles Marineris-style equatorial canyon scar
        const canyonDist = Math.abs(v - 0.52 - Math.sin(u * 12) * 0.025);
        if (u > 0.32 && u < 0.58 && canyonDist < 0.022) {
          const cFade = 1 - canyonDist / 0.022;
          r -= cFade * 48;
          g -= cFade * 24;
          b -= cFade * 16;
        }

        // Craters (dark bowl + bright rim)
        for (const c of craters) {
          const du = Math.min(Math.abs(u - c.u), 1 - Math.abs(u - c.u));
          const dv = v - c.v;
          const dist = Math.hypot(du, dv * 0.65);
          if (dist < c.r) {
            const ratio = dist / c.r;
            if (ratio > 0.78) {
              r += 24;
              g += 14;
              b += 8;
            } else {
              const depth = (1 - ratio / 0.78) * 28;
              r -= depth;
              g -= depth * 0.65;
              b -= depth * 0.45;
            }
          }
        }

        // Polar ice caps
        const iceThreshold = 0.86 + (detail - 0.5) * 0.08;
        if (absLat > iceThreshold) {
          const iceBlend = Math.min(1, (absLat - iceThreshold) / 0.07);
          r = r * (1 - iceBlend) + 238 * iceBlend;
          g = g * (1 - iceBlend) + 234 * iceBlend;
          b = b * (1 - iceBlend) + 230 * iceBlend;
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

    // Reusable offscreen buffer for pixel-accurate sphere rasterization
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
      const l = { x: -0.52, y: -0.38, z: 0.76 };
      const len = Math.hypot(l.x, l.y, l.z);
      return { x: l.x / len, y: l.y / len, z: l.z / len };
    })();

    const renderFrame = (now: number) => {
      const t = prefersReduced ? 0 : now * 0.00035;
      smoothPointerX += (targetPointerX - smoothPointerX) * 0.08;
      smoothPointerY += (targetPointerY - smoothPointerY) * 0.08;

      const spinLon = t * 0.9 + smoothPointerX * 0.8 + scrollAngle * 0.75;
      const tiltLat = 0.28 + smoothPointerY * 0.35; // ~25° Mars axial tilt + pointer

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.max(48, Math.min(width, height) * 0.31);
      const isDark = document.documentElement.classList.contains('dark');

      const fov = 3.6;
      const project = (v: Vec3) => {
        const scale = fov / (fov - v.z);
        return {
          x: cx + v.x * radius * scale,
          y: cy + v.y * radius * scale,
          z: v.z,
        };
      };

      // Subtle atmospheric halo behind Mars
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.82, cx, cy, radius * 1.48);
      halo.addColorStop(0, isDark ? 'rgba(224, 109, 68, 0.24)' : 'rgba(217, 107, 67, 0.18)');
      halo.addColorStop(0.6, isDark ? 'rgba(224, 109, 68, 0.06)' : 'rgba(217, 107, 67, 0.05)');
      halo.addColorStop(1, 'rgba(224, 109, 68, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.48, 0, Math.PI * 2);
      ctx.fill();

      // Back half of Phobos & Deimos orbits
      const drawOrbit = (rx: number, tiltX: number, tiltY: number, moonAngle: number, moonSize: number, color: string) => {
        ctx.beginPath();
        const steps = 64;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const p = rotatePoint({ x: Math.cos(a) * rx, y: Math.sin(a) * rx, z: 0 }, tiltX, tiltY, 0);
          const proj = project(p);
          if (i === 0) ctx.moveTo(proj.x, proj.y);
          else ctx.lineTo(proj.x, proj.y);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.stroke();

        const mp = rotatePoint(
          { x: Math.cos(moonAngle) * rx, y: Math.sin(moonAngle) * rx, z: 0 },
          tiltX,
          tiltY,
          0
        );
        return { proj: project(mp), z: mp.z, size: moonSize };
      };

      const phobos = drawOrbit(
        1.48,
        1.12 + smoothPointerY * 0.2,
        0.35 + smoothPointerX * 0.2,
        t * 2.4,
        3.2,
        isDark ? 'rgba(224, 109, 68, 0.26)' : 'rgba(180, 83, 9, 0.22)'
      );
      const deimos = drawOrbit(
        1.78,
        0.72 - smoothPointerY * 0.15,
        -0.55 + smoothPointerX * 0.2,
        -t * 1.4 + 2.1,
        2.3,
        isDark ? 'rgba(161, 161, 170, 0.20)' : 'rgba(113, 113, 122, 0.20)'
      );

      // Draw moons behind Mars
      for (const m of [phobos, deimos]) {
        if (m.z < 0) {
          ctx.beginPath();
          ctx.arc(m.proj.x, m.proj.y, m.size, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? 'rgba(212, 212, 216, 0.7)' : 'rgba(82, 82, 91, 0.7)';
          ctx.fill();
        }
      }

      // Rasterize 3D lit Mars sphere into offscreen buffer
      const size = Math.max(2, Math.ceil(radius * 2));
      if (sphereCtx) {
        if (sphereCanvas.width !== size || sphereCanvas.height !== size) {
          sphereCanvas.width = size;
          sphereCanvas.height = size;
        }
        const img = sphereCtx.createImageData(size, size);
        const data = img.data;
        const rPx = size / 2;
        const cosTilt = Math.cos(tiltLat);
        const sinTilt = Math.sin(tiltLat);

        for (let py = 0; py < size; py++) {
          const ny = (py - rPx) / rPx;
          const ny2 = ny * ny;
          for (let px = 0; px < size; px++) {
            const nx = (px - rPx) / rPx;
            const d2 = nx * nx + ny2;
            if (d2 > 1) continue;

            const nz = Math.sqrt(1 - d2);
            // Rotate normal around X for axial tilt
            const ry = ny * cosTilt - nz * sinTilt;
            const rz = ny * sinTilt + nz * cosTilt;
            const rx = nx;

            // Spherical UV mapping
            const lon = Math.atan2(rx, rz) + spinLon;
            const lat = Math.asin(Math.max(-1, Math.min(1, ry)));
            const u = ((lon / (Math.PI * 2)) % 1 + 1) % 1;
            const v = lat / Math.PI + 0.5;

            const tx = Math.min(texW - 1, Math.floor(u * texW));
            const ty = Math.min(texH - 1, Math.floor(v * texH));
            const tIdx = (ty * texW + tx) * 4;

            // Lambertian diffuse + subtle ambient + dusty atmospheric rim
            const dot = nx * lightDir.x + ny * lightDir.y + nz * lightDir.z;
            const diffuse = Math.max(0.08, Math.min(1.08, 0.22 + Math.max(0, dot) * 0.92));
            const rim = Math.pow(1 - nz, 3.0) * 0.45 * Math.max(0.15, dot + 0.4);

            const outIdx = (py * size + px) * 4;
            data[outIdx] = Math.min(255, texData[tIdx] * diffuse + 235 * rim);
            data[outIdx + 1] = Math.min(255, texData[tIdx + 1] * diffuse + 115 * rim);
            data[outIdx + 2] = Math.min(255, texData[tIdx + 2] * diffuse + 72 * rim);
            // Anti-aliased edge
            const edgeAlpha = d2 > 0.96 ? Math.max(0, (1 - d2) / 0.04) * 255 : 255;
            data[outIdx + 3] = edgeAlpha;
          }
        }
        sphereCtx.putImageData(img, 0, 0);
        ctx.drawImage(sphereCanvas, cx - rPx, cy - rPx);
      }

      // Draw moons in front of Mars
      for (const m of [phobos, deimos]) {
        if (m.z >= 0) {
          ctx.beginPath();
          ctx.arc(m.proj.x, m.proj.y, m.size, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? '#F4F4F5' : '#3F3F46';
          ctx.fill();
        }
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
        <span className="h-1.5 w-1.5 rounded-full bg-[#E06D44]" />
        <span>Mars · Interactive 3D</span>
      </div>
    </div>
  );
}
