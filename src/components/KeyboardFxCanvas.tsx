import React, { useEffect, useRef } from 'react';
import { DynamicEffectId, LightBlendMode } from '../types/keyboard';

export interface FxPulseEvent {
  nx: number; // normalized [0..1]
  ny: number; // normalized [0..1]
  time: number;
  colorIndex: number;
}

export interface GlideTrailPoint {
  x: number;
  y: number;
  time: number;
}

interface KeyboardFxCanvasProps {
  activeEffects: DynamicEffectId[];
  fxAmbientLight: boolean;
  fxTapBloom: boolean;
  lightBlendMode: LightBlendMode;
  colors: [string, string, string, string];
  brightness: number; // 15..100
  colorIntensity: number; // 15..100
  speed: number; // 1..12
  blendWithBackground: boolean;
  ultraFastGpu: boolean;
  pulseRef: React.MutableRefObject<FxPulseEvent | null>;
  trailRef: React.MutableRefObject<FxPulseEvent[]>;
  glidePointsRef?: React.MutableRefObject<GlideTrailPoint[]>;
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
  lightBlendMode,
  colors,
  brightness,
  colorIntensity,
  speed,
  blendWithBackground,
  ultraFastGpu,
  pulseRef,
  trailRef,
  glidePointsRef,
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
    const modeBoost =
      lightBlendMode === 'intense-neon'
        ? 1.32
        : lightBlendMode === 'soft-pastel'
        ? 0.72
        : 1;
    const alphaScale = (brightness / 100) * (colorIntensity / 100) * modeBoost;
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
      const colorShiftOffset =
        lightBlendMode === 'disco-rgb' ? Math.floor(t * 2.5) : 0;

      const pickRgb = (idx: number): [number, number, number] =>
        rgbColors[(idx + colorShiftOffset) % rgbColors.length];

      // 1. Multi-layer ambient light shaders (20 total effects)
      if (!prefersReduced && fxAmbientLight) {
        if (hasEffect('kaleidoscope') || hasEffect('aurora')) {
          for (let i = 0; i < 4; i++) {
            const cx = w * (0.5 + 0.36 * Math.sin(t * 0.8 + i * 1.6));
            const cy = h * (0.5 + 0.32 * Math.cos(t * 0.65 + i * 2.1));
            const [r, g, b] = pickRgb(i);
            const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(6, w * 0.42));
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
            const [r, g, b] = pickRgb(col);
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
          const [r, g, b] = pickRgb(0);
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
          const [r, g, b] = pickRgb(Math.floor(t));
          const grad = ctx.createRadialGradient(ox, oy, 2, ox, oy, 95);
          grad.addColorStop(0, `rgba(${r},${g},${b},${0.52 * alphaScale})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }
        if (hasEffect('halo-orbit')) {
          for (let k = 0; k < 2; k++) {
            const dir = k === 0 ? 1 : -1;
            const ox = w * (0.5 + 0.44 * Math.cos(t * 1.15 * dir + k * Math.PI));
            const oy = h * (0.5 + 0.4 * Math.sin(t * 1.15 * dir + k * Math.PI));
            const [r, g, b] = pickRgb(k * 2);
            const grad = ctx.createRadialGradient(ox, oy, 2, ox, oy, 75);
            grad.addColorStop(0, `rgba(${r},${g},${b},${0.55 * alphaScale})`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);
          }
        }
        if (hasEffect('pulse')) {
          const beat = Math.sin(t * 2.2) * 0.5 + 0.5;
          const [r, g, b] = pickRgb(1);
          const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.max(12, w * 0.6));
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
            const [r, g, b] = pickRgb(f);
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
            const [r, g, b] = pickRgb(c);
            const grad = ctx.createRadialGradient(fx, fy, 2, fx, fy, 64);
            grad.addColorStop(0, `rgba(${r},${g},${b},${0.42 * (1 - rise) * alphaScale})`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(fx - 64, fy - 64, 128, 128);
          }
        }
        if (hasEffect('starfield')) {
          for (let s = 0; s < 14; s++) {
            const prog = (t * (0.55 + (s % 3) * 0.22) + s * 0.19) % 1.2;
            const sx = w * ((prog + s * 0.08) % 1.1);
            const sy = h * ((prog * 0.85 + s * 0.13) % 1.05);
            const [r, g, b] = pickRgb(s);
            ctx.strokeStyle = `rgba(${r},${g},${b},${0.46 * alphaScale})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(sx - 14, sy - 10);
            ctx.lineTo(sx, sy);
            ctx.stroke();
          }
        }
        if (hasEffect('heartbeat')) {
          const [r, g, b] = pickRgb(2);
          ctx.strokeStyle = `rgba(${r},${g},${b},${0.45 * alphaScale})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 6) {
            const phase = (x / w) * 6 - t * 2.6;
            const spike =
              Math.abs(Math.sin(phase * 0.7)) > 0.94
                ? Math.sin(phase * 7) * 22
                : Math.sin(phase) * 4;
            const py = h * 0.52 + spike;
            if (x === 0) ctx.moveTo(x, py);
            else ctx.lineTo(x, py);
          }
          ctx.stroke();
        }
        if (hasEffect('vortex')) {
          const cx = w * 0.5;
          const cy = h * 0.5;
          for (let arm = 0; arm < 4; arm++) {
            const [r, g, b] = pickRgb(arm);
            ctx.strokeStyle = `rgba(${r},${g},${b},${0.35 * alphaScale})`;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let step = 0; step <= 20; step++) {
              const frac = step / 20;
              const ang = t * 1.4 + arm * (Math.PI / 2) + frac * 3.1;
              const rad = frac * Math.max(w, h) * 0.45;
              const px = cx + Math.cos(ang) * rad;
              const py = cy + Math.sin(ang) * rad * 0.62;
              if (step === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
        }
        if (hasEffect('confetti')) {
          for (let d = 0; d < 12; d++) {
            const dx = ((d * 0.19 + Math.sin(t + d) * 0.04) % 1) * w;
            const dy = ((t * 0.25 + d * 0.27) % 1) * h;
            const [r, g, b] = pickRgb(d);
            ctx.fillStyle = `rgba(${r},${g},${b},${0.45 * alphaScale})`;
            ctx.beginPath();
            ctx.moveTo(dx, dy - 5);
            ctx.lineTo(dx + 4, dy);
            ctx.lineTo(dx, dy + 5);
            ctx.lineTo(dx - 4, dy);
            ctx.closePath();
            ctx.fill();
          }
        }
        if (hasEffect('equalizer')) {
          const bars = 14;
          const bw = w / bars;
          for (let bIdx = 0; bIdx < bars; bIdx++) {
            const amp = 0.22 + 0.65 * Math.abs(Math.sin(t * 2.8 + bIdx * 0.6));
            const bh = h * 0.45 * amp;
            const [r, g, b] = pickRgb(bIdx);
            const grad = ctx.createLinearGradient(0, h, 0, h - bh);
            grad.addColorStop(0, `rgba(${r},${g},${b},${0.44 * alphaScale})`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(bIdx * bw + 3, h - bh, Math.max(3, bw - 6), bh);
          }
        }
        if (hasEffect('warp')) {
          const cx = w * 0.5;
          const cy = h * 0.5;
          for (let ray = 0; ray < 12; ray++) {
            const ang = (Math.PI * 2 * ray) / 12 + t * 0.25;
            const p0 = ((t * 0.9 + ray * 0.14) % 1) * 0.7;
            const p1 = p0 + 0.22;
            const [r, g, b] = pickRgb(ray);
            ctx.strokeStyle = `rgba(${r},${g},${b},${0.48 * alphaScale})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * w * p0, cy + Math.sin(ang) * h * p0);
            ctx.lineTo(cx + Math.cos(ang) * w * p1, cy + Math.sin(ang) * h * p1);
            ctx.stroke();
          }
        }
        if (hasEffect('prism-wave')) {
          for (let band = 0; band < 3; band++) {
            const [r, g, b] = pickRgb(band);
            ctx.strokeStyle = `rgba(${r},${g},${b},${0.42 * alphaScale})`;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 8) {
              const py = h * (0.28 + band * 0.22) + Math.sin((x / w) * 6 + t * 2.2 + band) * 18;
              if (x === 0) ctx.moveTo(x, py);
              else ctx.lineTo(x, py);
            }
            ctx.stroke();
          }
        }
        if (hasEffect('magic-runes')) {
          const cx = w * 0.5;
          const cy = h * 0.5;
          const baseRad = Math.max(24, Math.min(w, h) * 0.34);
          for (let ring = 0; ring < 2; ring++) {
            const rad = baseRad * (ring === 0 ? 1 : 0.66);
            const [r, g, b] = pickRgb(ring);
            ctx.strokeStyle = `rgba(${r},${g},${b},${0.34 * alphaScale})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(cx, cy, rad, 0, Math.PI * 2);
            ctx.stroke();

            // Rotating arcane hexagram / diamond vertices
            const verts = ring === 0 ? 6 : 4;
            const rot = t * (ring === 0 ? 0.45 : -0.7);
            ctx.beginPath();
            for (let v = 0; v <= verts; v++) {
              const a = rot + (Math.PI * 2 * (v % verts)) / verts;
              const vx = cx + Math.cos(a) * rad;
              const vy = cy + Math.sin(a) * rad * 0.78;
              if (v === 0) ctx.moveTo(vx, vy);
              else ctx.lineTo(vx, vy);
            }
            ctx.stroke();
          }
          // Drifting spell motes
          for (let m = 0; m < 10; m++) {
            const mx = w * (0.08 + ((m * 0.23 + Math.sin(t * 0.7 + m) * 0.06) % 0.86));
            const my = h * (0.12 + ((m * 0.37 + Math.cos(t * 0.6 + m) * 0.08) % 0.78));
            const [r, g, b] = pickRgb(m + 1);
            const sparkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.1 + m * 1.4));
            const grad = ctx.createRadialGradient(mx, my, 1, mx, my, 18);
            grad.addColorStop(0, `rgba(${r},${g},${b},${0.6 * sparkle * alphaScale})`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(mx - 18, my - 18, 36, 36);
          }
        }
        if (hasEffect('enchanted-spores')) {
          for (let s = 0; s < 12; s++) {
            const driftX = (s * 0.17 + t * 0.04 + Math.sin(t * 0.8 + s) * 0.05) % 1;
            const driftY = 1 - ((s * 0.23 + t * 0.09) % 1);
            const sx = w * driftX;
            const sy = h * driftY;
            const rad = Math.max(8, 18 + (s % 4) * 7);
            const [r, g, b] = pickRgb(s);
            const pulse = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + s * 1.1));
            const grad = ctx.createRadialGradient(sx, sy, 1, sx, sy, rad);
            grad.addColorStop(0, `rgba(${r},${g},${b},${0.52 * pulse * alphaScale})`);
            grad.addColorStop(0.55, `rgba(${r},${g},${b},${0.18 * pulse * alphaScale})`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(sx - rad, sy - rad, rad * 2, rad * 2);
          }
        }
        if (hasEffect('cosmos-nebula')) {
          for (let n = 0; n < 4; n++) {
            const nx = w * (0.2 + n * 0.2 + Math.sin(t * 0.35 + n * 1.4) * 0.08);
            const ny = h * (0.3 + (n % 2) * 0.38 + Math.cos(t * 0.42 + n) * 0.08);
            const [r, g, b] = pickRgb(n);
            const rad = Math.max(40, w * 0.32);
            const grad = ctx.createRadialGradient(nx, ny, 4, nx, ny, rad);
            grad.addColorStop(0, `rgba(${r},${g},${b},${0.36 * alphaScale})`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);
          }
          // Twinkling starfield + constellation line
          ctx.beginPath();
          for (let st = 0; st < 8; st++) {
            const sx = w * (0.1 + ((st * 0.13) % 0.82));
            const sy = h * (0.18 + ((st * 0.31) % 0.68));
            const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.4 + st * 1.9));
            ctx.fillStyle = `rgba(248, 250, 252, ${0.75 * tw * alphaScale})`;
            ctx.fillRect(sx - 1.2, sy - 1.2, 2.4, 2.4);
            if (st === 0) ctx.moveTo(sx, sy);
            else if (st < 5) ctx.lineTo(sx, sy);
          }
          ctx.strokeStyle = `rgba(224, 242, 254, ${0.18 * alphaScale})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
        if (hasEffect('caustic-glass')) {
          for (let c = 0; c < 4; c++) {
            const [r, g, b] = pickRgb(c);
            ctx.strokeStyle = `rgba(${Math.min(255, r + 90)},${Math.min(255, g + 90)},${Math.min(255, b + 90)},${0.32 * alphaScale})`;
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 10) {
              const wave =
                Math.sin((x / w) * 7 + t * 1.6 + c * 1.5) * 14 +
                Math.cos((x / w) * 4 - t * 1.1 + c) * 9;
              const py = h * (0.2 + c * 0.2) + wave;
              if (x === 0) ctx.moveTo(x, py);
              else ctx.lineTo(x, py);
            }
            ctx.stroke();
          }
          const glintX = ((t * 0.35) % 1.3 - 0.15) * w;
          const glintGrad = ctx.createLinearGradient(glintX - 45, 0, glintX + 45, h);
          glintGrad.addColorStop(0, 'rgba(255,255,255,0)');
          glintGrad.addColorStop(0.5, `rgba(255,255,255,${0.26 * alphaScale})`);
          glintGrad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = glintGrad;
          ctx.fillRect(0, 0, w, h);
        }
      }

      // 2. Tap shockwaves, ripples & luminous trails (independently toggleable!)
      const hasTrailEffect = hasEffect('trail');
      const hasRippleEffect = hasEffect('ripple');
      const maxWindow = hasTrailEffect ? 1150 : 620;

      const recentTrails = trailRef.current.filter((ev) => Math.max(0, now - ev.time) < maxWindow);
      trailRef.current = recentTrails;

      for (const ev of recentTrails) {
        const dt = Math.max(0, now - ev.time);
        const life = Math.max(0, Math.min(1, 1 - dt / maxWindow));
        const px = ev.nx * w;
        const py = ev.ny * h;
        const [r, g, b] = pickRgb(ev.colorIndex);

        if (fxTapBloom || hasTrailEffect) {
          const bloom = ctx.createRadialGradient(px, py, 2, px, py, hasTrailEffect ? 62 : 48);
          bloom.addColorStop(0, `rgba(${r},${g},${b},${0.55 * life * alphaScale})`);
          bloom.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = bloom;
          ctx.fillRect(px - 62, py - 62, 124, 124);
        }

        if (hasRippleEffect) {
          const radius = Math.max(0.5, 12 + dt * 0.25);
          ctx.strokeStyle = `rgba(${r},${g},${b},${0.56 * life * alphaScale})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 3. Lightning cross beam on latest tap
      const latest = pulseRef.current;
      const latestDt = latest ? Math.max(0, now - latest.time) : Infinity;
      if (latest && hasEffect('lightning') && latestDt < 420) {
        const life = Math.max(0, Math.min(1, 1 - latestDt / 420));
        const px = latest.nx * w;
        const py = latest.ny * h;
        const [r, g, b] = pickRgb(0);
        ctx.strokeStyle = `rgba(${r},${g},${b},${0.65 * life * alphaScale})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(w, py);
        ctx.moveTo(px, 0);
        ctx.lineTo(px, h);
        ctx.stroke();
      }

      // 4. Glide typing luminous ribbon
      if (glidePointsRef) {
        const freshGlide = glidePointsRef.current.filter((pt) => Math.max(0, now - pt.time) < 480);
        glidePointsRef.current = freshGlide;
        if (freshGlide.length >= 2) {
          const [r, g, b] = pickRgb(0);
          const [r2, g2, b2] = pickRgb(1);
          const grad = ctx.createLinearGradient(
            freshGlide[0].x,
            freshGlide[0].y,
            freshGlide[freshGlide.length - 1].x,
            freshGlide[freshGlide.length - 1].y
          );
          grad.addColorStop(0, `rgba(${r},${g},${b},0.15)`);
          grad.addColorStop(1, `rgba(${r2},${g2},${b2},0.92)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(freshGlide[0].x, freshGlide[0].y);
          for (let i = 1; i < freshGlide.length; i++) {
            ctx.lineTo(freshGlide[i].x, freshGlide[i].y);
          }
          ctx.stroke();
        }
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
    lightBlendMode,
    colors,
    brightness,
    colorIntensity,
    speed,
    blendWithBackground,
    ultraFastGpu,
    pulseRef,
    trailRef,
    glidePointsRef,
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
