/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Procedural 1927 Metropolis-inspired B&W Cathode Monitor rendered on HTML5 Canvas.
 * Zero external video embeds. Honors Calm Lights & prefers-reduced-motion (WCAG 2.3.1 safe).
 */

import React, { useEffect, useRef } from 'react';

interface MetropolisMonitorProps {
  calmLights: boolean;
  label: string;
  caption: string;
  calmCaption: string;
}

function drawRivetedGear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  teeth: number,
  angle: number,
  tone: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  ctx.beginPath();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.5;
    const a3 = a0 + step * 0.72;
    if (i === 0) {
      ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    } else {
      ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    }
    ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  ctx.closePath();
  ctx.fillStyle = tone;
  ctx.fill();
  ctx.strokeStyle = '#d4d4d8';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Inner cutout spokes
  const hubR = innerR * 0.34;
  const rimR = innerR * 0.78;
  ctx.fillStyle = '#0c0d0f';
  const spokes = 6;
  for (let s = 0; s < spokes; s++) {
    const sa = (s * Math.PI * 2) / spokes;
    const sb = sa + (Math.PI * 2) / spokes - 0.34;
    ctx.beginPath();
    ctx.arc(0, 0, rimR, sa, sb);
    ctx.arc(0, 0, hubR, sb, sa, true);
    ctx.closePath();
    ctx.fill();
  }

  // Center axle & rivets
  ctx.beginPath();
  ctx.arc(0, 0, hubR * 0.52, 0, Math.PI * 2);
  ctx.fillStyle = '#18181b';
  ctx.fill();
  ctx.strokeStyle = '#e4e4e7';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.restore();
}

export const MetropolisMonitor: React.FC<MetropolisMonitorProps> = ({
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

    const width = canvas.width;
    const height = canvas.height;
    let rafId = 0;
    let startTs = performance.now();

    const renderFrame = (timeSec: number, isStatic: boolean) => {
      // Deep silver-halide darkroom backdrop
      const bg = ctx.createRadialGradient(
        width * 0.48,
        height * 0.48,
        16,
        width * 0.5,
        height * 0.5,
        width * 0.68
      );
      bg.addColorStop(0, '#27272a');
      bg.addColorStop(0.65, '#141416');
      bg.addColorStop(1, '#070709');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Gentle 1927 Art-Deco Expressionist searchlight beams (smooth, slow, zero flash)
      ctx.save();
      const beamSweep = isStatic ? 0 : Math.sin(timeSec * 0.45) * 18;
      ctx.fillStyle = 'rgba(228, 228, 231, 0.06)';
      ctx.beginPath();
      ctx.moveTo(width * 0.5, height);
      ctx.lineTo(width * 0.14 + beamSweep, 0);
      ctx.lineTo(width * 0.36 + beamSweep, 0);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(width * 0.5, height);
      ctx.lineTo(width * 0.64 - beamSweep, 0);
      ctx.lineTo(width * 0.86 - beamSweep, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Background Monumental Arch Ribs
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.24)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.94, width * 0.44, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.94, width * 0.33, Math.PI, 0);
      ctx.stroke();

      // Interlocking Giant Clockwork Gears
      const mainAngle = isStatic ? 0.32 : timeSec * 0.48;
      drawRivetedGear(ctx, 108, 104, 62, 51, 14, mainAngle, '#3f3f46');
      drawRivetedGear(ctx, 198, 70, 38, 30, 10, -mainAngle * 1.4 + 0.2, '#52525b');
      drawRivetedGear(ctx, 44, 46, 30, 23, 8, -mainAngle * 1.75, '#27272a');

      // Reciprocating Steam Piston Assembly (Right Alcove)
      const pistonCycle = isStatic ? 0.4 : timeSec * 1.35;
      const crankX = 198 + Math.cos(-mainAngle * 1.4) * 18;
      const crankY = 70 + Math.sin(-mainAngle * 1.4) * 18;
      const pistonTop = 104 + Math.sin(pistonCycle) * 24;

      // Cylinder housing
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#a1a1aa';
      ctx.lineWidth = 2;
      ctx.fillRect(256, 76, 42, 92);
      ctx.strokeRect(256, 76, 42, 92);

      // Piston head
      ctx.fillStyle = '#d4d4d8';
      ctx.fillRect(261, pistonTop, 32, 16);
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(261, pistonTop, 32, 16);

      // Connecting steel rod from flywheel to piston yoke
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(crankX, crankY);
      ctx.lineTo(277, pistonTop + 8);
      ctx.stroke();

      // Twin piston guide shafts
      ctx.strokeStyle = '#71717a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(277, 26);
      ctx.lineTo(277, pistonTop);
      ctx.stroke();

      // Steam vent plume puffs (monochrome smooth ellipses)
      for (let i = 0; i < 4; i++) {
        const phase = isStatic ? i * 0.25 : ((timeSec * 0.55 + i * 0.25) % 1);
        const sy = 72 - phase * 58;
        const sx = 277 + Math.sin(phase * 5 + i) * 12;
        const sr = 6 + phase * 16;
        const alpha = (1 - phase) * 0.22;
        ctx.fillStyle = `rgba(228, 228, 231, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Clockwork Pressure Dial Overlay (Bottom Left)
      ctx.save();
      ctx.strokeStyle = 'rgba(212, 212, 216, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(44, 152, 18, 0, Math.PI * 2);
      ctx.stroke();
      const needleAngle = isStatic ? -0.6 : -0.8 + Math.sin(timeSec * 1.1) * 0.55;
      ctx.beginPath();
      ctx.moveTo(44, 152);
      ctx.lineTo(44 + Math.cos(needleAngle) * 13, 152 + Math.sin(needleAngle) * 13);
      ctx.strokeStyle = '#f4f4f5';
      ctx.stroke();
      ctx.restore();

      // Authentic horizontal CRT scanlines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      for (let y = 0; y < height; y += 3) {
        ctx.fillRect(0, y, width, 1);
      }

      // Subtle monochrome film grain (static seed pattern when Calm Lights active)
      if (!isStatic) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for (let g = 0; g < 65; g++) {
          const gx = Math.random() * width;
          const gy = Math.random() * height;
          ctx.fillRect(gx, gy, 1.5, 1.5);
        }
        // Subtle 1927 vertical film-scratch line drifting slowly
        const scratchX = ((timeSec * 29) % (width + 80)) - 40;
        ctx.strokeStyle = 'rgba(244, 244, 245, 0.09)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(scratchX, 0);
        ctx.lineTo(scratchX + 2, height);
        ctx.stroke();
      }

      // CRT curved glass vignette
      const vig = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        width * 0.25,
        width * 0.5,
        height * 0.5,
        width * 0.65
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.68)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
    };

    if (calmLights) {
      renderFrame(0, true);
      return;
    }

    const tick = (now: number) => {
      const elapsedSec = (now - startTs) / 1000;
      renderFrame(elapsedSec, false);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights]);

  return (
    <div className="rounded-xl bg-[#0e0f13] border border-stone-700/90 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-stone-400">
        <span className="truncate">{label}</span>
        <span className="text-stone-500 shrink-0">CRT · B&amp;W</span>
      </div>

      {/* Riveted Iron Alcove Bezel */}
      <div className="relative rounded-lg p-1.5 bg-gradient-to-b from-stone-800 via-stone-900 to-stone-950 border border-stone-700 shadow-inner">
        <span className="absolute top-1 left-1 w-1.5 h-1.5 rounded-full bg-stone-600" aria-hidden="true" />
        <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-stone-600" aria-hidden="true" />
        <span className="absolute bottom-1 left-1 w-1.5 h-1.5 rounded-full bg-stone-600" aria-hidden="true" />
        <span className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-stone-600" aria-hidden="true" />

        <canvas
          ref={canvasRef}
          width={320}
          height={186}
          className="w-full h-auto block rounded-md bg-black border border-stone-950"
          aria-label="Monochrome 1927 clockwork gears and steam piston cathode monitor"
        />
      </div>

      <p className="text-[11px] text-stone-400 leading-snug">
        {calmLights ? calmCaption : caption}
      </p>
    </div>
  );
};
