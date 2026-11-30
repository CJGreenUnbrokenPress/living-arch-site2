/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Procedural 100% HTML5 Canvas B&W Cathode Screens for Brain Chamber III
 * ("The Navigator's Astrolabe") and Part B ("The Archivist's Louver Gallery").
 * Zero external video embeds. Honors Calm Lights & prefers-reduced-motion (WCAG 2.3.1 safe).
 */

import React, { useEffect, useRef } from 'react';

interface BrainCathodeProps {
  calmLights: boolean;
  label: string;
  caption: string;
  calmCaption: string;
}

/**
 * 1927 Metropolis / 1902 celestial-orrery B&W clockwork planetarium animation
 * with nitrate film grain and CRT scanlines.
 */
export const CelestialOrreryCathodeScreen: React.FC<BrainCathodeProps> = ({
  calmLights,
  label,
  caption,
  calmCaption,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    let rafId = 0;
    const startTs = performance.now();

    const renderFrame = (timeSec: number, isStatic: boolean) => {
      // Deep silver-halide observatory backdrop
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.68);
      bg.addColorStop(0, '#272a32');
      bg.addColorStop(0.6, '#111217');
      bg.addColorStop(1, '#050608');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const t = isStatic ? 1.2 : timeSec;

      // Subtle celestial meridian grid
      ctx.strokeStyle = 'rgba(212, 212, 216, 0.14)';
      ctx.lineWidth = 1;
      for (let r = 28; r <= 82; r += 26) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - 98, cy);
      ctx.lineTo(cx + 98, cy);
      ctx.moveTo(cx, cy - 86);
      ctx.lineTo(cx, cy + 86);
      ctx.stroke();

      // Rotating outer zodiac / astrolabe degree ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.14);
      ctx.strokeStyle = '#d4d4d8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 74, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12;
        const innerR = i % 3 === 0 ? 64 : 69;
        ctx.strokeStyle = i % 3 === 0 ? '#f4f4f5' : '#71717a';
        ctx.lineWidth = i % 3 === 0 ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
        ctx.lineTo(Math.cos(a) * 74, Math.sin(a) * 74);
        ctx.stroke();
      }
      ctx.restore();

      // Counter-rotating elliptical armillary hoop (1902 Méliès / 1927 Metropolis vibe)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 0.22);
      ctx.strokeStyle = '#a1a1aa';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 54, 24, 0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, 54, 24, -0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Central luminous clockwork sun gear
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.4);
      ctx.fillStyle = '#e4e4e7';
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.strokeStyle = '#f4f4f5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11);
        ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17);
        ctx.stroke();
      }
      ctx.restore();

      // Three orbiting monochrome worlds with brass-style mechanical arms
      const planets = [
        { r: 30, speed: 0.9, size: 4.5, phase: 0.4 },
        { r: 50, speed: -0.55, size: 6.2, phase: 2.3 },
        { r: 74, speed: 0.32, size: 5.0, phase: 4.5 },
      ];
      planets.forEach((p) => {
        const a = t * p.speed + p.phase;
        const px = cx + Math.cos(a) * p.r;
        const py = cy + Math.sin(a) * p.r;

        // Orrery mechanical strut
        ctx.strokeStyle = 'rgba(228, 228, 231, 0.35)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, py);
        ctx.stroke();

        // Crescent-shaded monochrome planet
        ctx.fillStyle = '#f4f4f5';
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.arc(px + p.size * 0.3, py + p.size * 0.1, p.size * 0.72, 0, Math.PI * 2);
        ctx.fill();
      });

      // Fixed background silver-nitrate stars
      const starCoords = [
        [28, 26],
        [52, 152],
        [284, 34],
        [272, 148],
        [44, 88],
        [292, 96],
        [88, 22],
        [232, 164],
      ];
      ctx.fillStyle = '#e4e4e7';
      starCoords.forEach(([sx, sy], idx) => {
        const twinkle = isStatic ? 0.65 : 0.4 + 0.4 * Math.sin(t * 1.4 + idx);
        ctx.globalAlpha = twinkle;
        ctx.fillRect(sx, sy, 2, 2);
      });
      ctx.globalAlpha = 1;

      // CRT Horizontal Scanlines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      for (let y = 0; y < h; y += 3) {
        ctx.fillRect(0, y, w, 1);
      }

      // Authentic vintage nitrate film grain (frozen in Calm Lights)
      if (!isStatic) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
        for (let g = 0; g < 65; g++) {
          ctx.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4);
        }
      }

      // Vignette
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.24, w * 0.5, h * 0.5, w * 0.65);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.72)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    };

    if (calmLights) {
      renderFrame(0, true);
      return;
    }

    const tick = (now: number) => {
      renderFrame((now - startTs) / 1000, false);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights]);

  return (
    <div className="rounded-xl bg-[#0b1018] border border-cyan-900/70 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-cyan-200/75">
        <span className="truncate">{label}</span>
        <span className="text-slate-400 shrink-0">1902 / 1927 · B&amp;W</span>
      </div>
      <div className="rounded-lg p-1.5 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border border-slate-700">
        <canvas
          ref={canvasRef}
          width={320}
          height={186}
          className="w-full h-auto block rounded-md bg-black border border-slate-950"
          aria-label="Monochrome celestial orrery and clockwork planetarium cathode screen"
        />
      </div>
      <p className="text-[11px] text-slate-400 leading-snug">
        {calmLights ? calmCaption : caption}
      </p>
    </div>
  );
};

/**
 * Snowy B&W Cathode Screen showing silent-film astrolabe hands & sighting alidades
 * for Part B: The Archivist's Louver Gallery.
 */
export const AstrolabeHandsCathodeScreen: React.FC<BrainCathodeProps> = ({
  calmLights,
  label,
  caption,
  calmCaption,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    let rafId = 0;
    const startTs = performance.now();

    const renderFrame = (timeSec: number, isStatic: boolean) => {
      ctx.fillStyle = '#0c0e13';
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const t = isStatic ? 0.6 : timeSec;

      // Outer compass dial
      ctx.strokeStyle = '#d4d4d8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, 64, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.stroke();

      // 12 dial ticks
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ctx.strokeStyle = i === 0 ? '#ffffff' : '#a1a1aa';
        ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54);
        ctx.lineTo(cx + Math.cos(a) * 63, cy + Math.sin(a) * 63);
        ctx.stroke();
      }

      // Sweeping silent-film astrolabe sighting hands (alidade + retes)
      const handA = isStatic ? -0.9 : t * 0.58;
      const handB = isStatic ? 1.2 : -t * 0.36;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(handA);
      ctx.strokeStyle = '#f4f4f5';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-48, 0);
      ctx.lineTo(56, 0);
      ctx.stroke();
      ctx.fillStyle = '#f4f4f5';
      ctx.beginPath();
      ctx.moveTo(60, 0);
      ctx.lineTo(48, -5);
      ctx.lineTo(48, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(handB);
      ctx.strokeStyle = '#a1a1aa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.lineTo(44, 0);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#f4f4f5';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Snowy cathode static flecks (frozen under Calm Lights)
      if (!isStatic) {
        for (let i = 0; i < 120; i++) {
          const v = Math.random() > 0.5 ? 235 : 28;
          ctx.fillStyle = `rgba(${v},${v},${v},0.11)`;
          ctx.fillRect(Math.random() * w, Math.random() * h, 2, 1.5);
        }
      }

      // Scanlines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      for (let y = 0; y < h; y += 3) {
        ctx.fillRect(0, y, w, 1);
      }

      const vig = ctx.createRadialGradient(cx, cy, w * 0.2, cx, cy, w * 0.64);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.75)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    };

    if (calmLights) {
      renderFrame(0, true);
      return;
    }

    const tick = (now: number) => {
      renderFrame((now - startTs) / 1000, false);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights]);

  return (
    <div className="rounded-xl bg-[#0c0e14] border border-slate-700/90 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
        <span className="truncate">{label}</span>
        <span className="text-slate-500 shrink-0">CRT · ASTROLABE</span>
      </div>
      <div className="rounded-lg p-1.5 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border border-slate-700">
        <canvas
          ref={canvasRef}
          width={300}
          height={174}
          className="w-full h-auto block rounded-md bg-black border border-slate-950"
          aria-label="Snowy monochrome cathode screen flashing silent-film astrolabe hands"
        />
      </div>
      <p className="text-[11px] text-slate-400 leading-snug">
        {calmLights ? calmCaption : caption}
      </p>
    </div>
  );
};
