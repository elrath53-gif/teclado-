import React, { useEffect, useRef } from 'react';
import { DynamicEffectId } from '../types/keyboard';

export interface FxPulseEvent {
  nx: number; // normalized [0..1]
  ny: number; // normalized [0..1]
  time: number;
  colorIndex: number;
}

interface KeyboardFxCanvasProps {
  activeEffects: DynamicEffectId[];
  fxAmbientLight: boolean;
  fxTapBloom: boolean;
  colors: [string, string, string, string];
  brightness: number; // 15..100
  colorIntensity: number; // 15..100
  speed: number; // 1..12
  blendWithBackground: boolean;
  ultraFastGpu: boolean;
  pulseRef: React.MutableRefObject<FxPulseEvent | null>;
  trailRef: React.MutableRefObject<FxPulseEvent[]>;
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0, 229, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export const KeyboardFxCanvas: React.FC<KeyboardFxCanvasProps> = ({
  activeEffects,
  fxAmbientLight,
  fxTapBloom,
  colors,
  brightness,
  colorIntensity,
  speed,
  blendWithBackground,
  ultraFastGpu,
  pulseRef,
  trailRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const dpr = ultraFastGpu ? Math.min(window.devicePixelRatio || 1, 2) : 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const rgbColors = colors.map(parseHexRgb);
    const alphaScale = (brightness / 100) * (colorIntensity / 100);
    const hasEffect = (id: DynamicEffectId) => activeEffects.includes(id);

    const renderFrame = (now: number) => {
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      if (w === 0 || h === 0) {
        if (!prefersReduced) rafId = requestAnimationFrame(renderFrame);
        return;
      }

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = blendWithBackground ? 'screen' : 'lighter';

      const t = now * 0.001 * (0.4 + speed * 0.22);

      // 1. Multi-layer ambient light shaders (only if fxAmbientLight is ON)
      if (!prefersReduced && fxAmbientLight) {
        if (hasEffect('kaleidoscope') || hasEffect('aurora')) {
          for (let i = 0; i < 4; i++) {
            const cx = w * (0.5 + 0.36 * Math.sin(t * 0.8 + i * 1.6));
            const cy = h * (0.5 + 0.32 * Math.cos(t * 0.65 + i * 2.1));
            const [r, g, b] = rgbColors[i % rgbColors.length];
            const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.42);
            grad.addColorStop(0, `rgba(${r},${g},${b},${0.34 * alphaScale})`);
            grad.addColorStop(0.55, `rgba(${r},${g},${b},${0.11 * alphaScale})`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);
          }
        }
        if (hasEffect('rain')) {
          for (let col = 0; col < 10; col++) {
            const x = ((col + 0.5) / 10) * w;
            const dropY = (((t * 1.35 + col * 0.37) % 1.4) - 0.2) * h;
            const [r, g, b] = rgbColors[col % rgbColors.length];
            const grad = ctx.createLinearGradient(x, dropY - 48, x, dropY + 14);
            grad.addColorStop(0, 'rgba(0,0,0,0)');
            grad.addColorStop(0.75, `rgba(${r},${g},${b},${0.38 * alphaScale})`);
            grad.addColorStop(1, `rgba(255,255,255,${0.25 * alphaScale})`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x, dropY - 48);
            ctx.lineTo(x, dropY + 14);
            ctx.stroke();
          }
        }
        if (hasEffect('scanner')) {
          const beamX = (Math.sin(t * 1.35) * 0.5 + 0.5) * w;
          const [r, g, b] = rgbColors[0];
          const grad = ctx.createLinearGradient(beamX - 42, 0, beamX + 42, 0);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.5, `rgba(${r},${g},${b},${0.45 * alphaScale})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(beamX - 42, 0, 84, h);
        }
        if (hasEffect('orbit')) {
          const ox = w * (0.5 + 0.38 * Math.cos(t * 1.3));
          const oy = h * (0.5 + 0.34 * Math.sin(t * 1.3));
          const [r, g, b] = rgbColors[Math.floor(t) % rgbColors.length];
          const grad = ctx.createRadialGradient(ox, oy, 2, ox, oy, 95);
          grad.addColorStop(0, `rgba(${r},${g},${b},${0.52 * alphaScale})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }
        if (hasEffect('pulse')) {
          const beat = Math.sin(t * 2.2) * 0.5 + 0.5;
          const [r, g, b] = rgbColors[1];
          const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.6);
          grad.addColorStop(0, `rgba(${r},${g},${b},${0.32 * beat * alphaScale})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }
        if (hasEffect('fireflies')) {
          for (let f = 0; f < 8; f++) {
            const fx = w * (0.1 + ((f * 0.29 + Math.sin(t * 0.4 + f) * 0.08) % 0.85));
            const fy = h * (0.15 + ((f * 0.41 + Math.cos(t * 0.5 + f) * 0.1) % 0.75));
            const glow = Math.pow(Math.sin(t * 1.6 + f * 1.7) * 0.5 + 0.5, 3);
            const [r, g, b] = rgbColors[f % rgbColors.length];
            const grad = ctx.createRadialGradient(fx, fy, 1, fx, fy, 36);
            grad.addColorStop(0, `rgba(${r},${g},${b},${0.5 * glow * alphaScale})`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(fx - 36, fy - 36, 72, 72);
          }
        }
        if (hasEffect('cold-fire')) {
          for (let c = 0; c < 5; c++) {
            const fx = w * (0.12 + c * 0.19);
            const rise = (t * 1.1 + c * 0.31) % 1;
            const fy = h * (1 - rise * 0.85);
            const [r, g, b] = rgbColors[c % rgbColors.length];
            const grad = ctx.createRadialGradient(fx, fy, 2, fx, fy, 64);
            grad.addColorStop(0, `rgba(${r},${g},${b},${0.42 * (1 - rise) * alphaScale})`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(fx - 64, fy - 64, 128, 128);
          }
        }
      }

      // 2. Tap shockwaves, ripples & luminous trails (independently toggleable!)
      const hasTrailEffect = hasEffect('trail');
      const hasRippleEffect = hasEffect('ripple');
      const maxWindow = hasTrailEffect ? 1150 : 620;

      const recentTrails = trailRef.current.filter((ev) => now - ev.time < maxWindow);
      trailRef.current = recentTrails;

      for (const ev of recentTrails) {
        const dt = now - ev.time;
        const life = 1 - dt / maxWindow;
        const px = ev.nx * w;
        const py = ev.ny * h;
        const [r, g, b] = rgbColors[ev.colorIndex % rgbColors.length];

        if (fxTapBloom || hasTrailEffect) {
          const bloom = ctx.createRadialGradient(px, py, 2, px, py, hasTrailEffect ? 62 : 48);
          bloom.addColorStop(0, `rgba(${r},${g},${b},${0.55 * life * alphaScale})`);
          bloom.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = bloom;
          ctx.fillRect(px - 62, py - 62, 124, 124);
        }

        if (hasRippleEffect) {
          const radius = 12 + dt * 0.25;
          ctx.strokeStyle = `rgba(${r},${g},${b},${0.56 * life * alphaScale})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 3. Lightning cross beam on latest tap
      const latest = pulseRef.current;
      if (latest && hasEffect('lightning') && now - latest.time < 420) {
        const life = 1 - (now - latest.time) / 420;
        const px = latest.nx * w;
        const py = latest.ny * h;
        const [r, g, b] = rgbColors[0];
        ctx.strokeStyle = `rgba(${r},${g},${b},${0.65 * life * alphaScale})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(w, py);
        ctx.moveTo(px, 0);
        ctx.lineTo(px, h);
        ctx.stroke();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [
    activeEffects,
    fxAmbientLight,
    fxTapBloom,
    colors,
    brightness,
    colorIntensity,
    speed,
    blendWithBackground,
    ultraFastGpu,
    pulseRef,
    trailRef,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{
        willChange: ultraFastGpu ? 'transform, opacity' : 'auto',
        transform: 'translateZ(0)',
      }}
    />
  );
};
