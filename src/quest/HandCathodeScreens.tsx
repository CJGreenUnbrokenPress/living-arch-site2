/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Procedural 100% HTML5 Canvas B&W Cathode Screens for Hand Chamber III
 * ("Thunder's Anvil Forge") and Part B ("The Glass-Spine Watch Shutter").
 * Zero external video embeds. Honors Calm Lights & prefers-reduced-motion (WCAG 2.3.1 safe).
 */

import React, { useEffect, useRef } from 'react';

interface HandCathodeProps {
  calmLights: boolean;
  label: string;
  caption: string;
  calmCaption: string;
}

/**
 * 1927 Metropolis-inspired B&W giant foundry flywheel, lever-hands & steam-hammer silhouette loop.
 */
export const FoundryFlywheelCathodeScreen: React.FC<HandCathodeProps> = ({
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
      // Deep monochrome foundry backdrop
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 14, w * 0.5, h * 0.5, w * 0.7);
      bg.addColorStop(0, '#2a2a2f');
      bg.addColorStop(0.65, '#131317');
      bg.addColorStop(1, '#060608');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Giant Riveted Foundry Flywheel (Left-Center)
      const wheelX = 104;
      const wheelY = 98;
      const wheelR = 68;
      const angle = isStatic ? 0.4 : timeSec * 0.55;

      ctx.save();
      ctx.translate(wheelX, wheelY);
      ctx.rotate(angle);
      ctx.strokeStyle = '#d4d4d8';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, wheelR - 11, 0, Math.PI * 2);
      ctx.stroke();

      // 8 Flywheel Spokes
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.strokeStyle = '#a1a1aa';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (wheelR - 5), Math.sin(a) * (wheelR - 5));
        ctx.stroke();
      }
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Silhouetted Foundry Operator Lever-Hands (Center-Bottom)
      const leverTilt = isStatic ? -0.25 : Math.sin(timeSec * 1.15) * 0.34;
      ctx.save();
      ctx.translate(188, 166);
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.sin(leverTilt) * 44, -Math.cos(leverTilt) * 44);
      ctx.stroke();
      // Lever handle grip + gloved silhouette hand
      ctx.fillStyle = '#f4f4f5';
      ctx.beginPath();
      ctx.arc(Math.sin(leverTilt) * 44, -Math.cos(leverTilt) * 44, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Control Pedestal Silhouette
      ctx.fillStyle = '#09090b';
      ctx.fillRect(168, 154, 42, 32);
      ctx.strokeStyle = '#71717a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(168, 154, 42, 32);

      // Massive Steam-Hammer & Anvil Silhouette (Right Column)
      const hammerWave = isStatic ? 0.35 : (Math.sin(timeSec * 1.8) + 1) * 0.5;
      const ramY = 44 + hammerWave * 56;

      // Hammer guide frame
      ctx.fillStyle = '#18181b';
      ctx.fillRect(236, 12, 10, 168);
      ctx.fillRect(292, 12, 10, 168);

      // Overhead steam cylinder
      ctx.fillStyle = '#27272a';
      ctx.strokeStyle = '#a1a1aa';
      ctx.lineWidth = 1.6;
      ctx.fillRect(246, 12, 46, 30);
      ctx.strokeRect(246, 12, 46, 30);

      // Piston shaft + heavy drop hammer head
      ctx.fillStyle = '#d4d4d8';
      ctx.fillRect(265, 42, 8, ramY - 36);
      ctx.fillStyle = '#e4e4e7';
      ctx.fillRect(248, ramY, 42, 24);
      ctx.strokeStyle = '#09090b';
      ctx.strokeRect(248, ramY, 42, 24);

      // Thunder's Anvil Block at Base
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#d4d4d8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(234, 152);
      ctx.lineTo(304, 152);
      ctx.lineTo(294, 134);
      ctx.lineTo(244, 134);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rising monochrome steam plumes from hammer strike
      for (let i = 0; i < 3; i++) {
        const p = isStatic ? i * 0.3 : (timeSec * 0.55 + i * 0.33) % 1;
        const sx = 269 + (i - 1) * 18 + Math.sin(p * 4) * 7;
        const sy = 132 - p * 46;
        const alpha = (1 - p) * 0.2;
        ctx.fillStyle = `rgba(244, 244, 245, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 6 + p * 12, 0, Math.PI * 2);
        ctx.fill();
      }

      // Horizontal CRT scanlines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      for (let y = 0; y < h; y += 3) {
        ctx.fillRect(0, y, w, 1);
      }

      // Vintage silver-nitrate grain (frozen when Calm Lights active)
      if (!isStatic) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
        for (let g = 0; g < 60; g++) {
          ctx.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4);
        }
      }

      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.24, w * 0.5, h * 0.5, w * 0.65);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.7)');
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
    <div className="rounded-xl bg-[#0e0f13] border border-stone-700/90 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-stone-400">
        <span className="truncate">{label}</span>
        <span className="text-stone-500 shrink-0">1927 · B&amp;W</span>
      </div>
      <div className="rounded-lg p-1.5 bg-gradient-to-b from-stone-800 via-stone-900 to-stone-950 border border-stone-700">
        <canvas
          ref={canvasRef}
          width={320}
          height={186}
          className="w-full h-auto block rounded-md bg-black border border-stone-950"
          aria-label="Monochrome 1927 foundry flywheel, lever-hands, and steam hammer cathode screen"
        />
      </div>
      <p className="text-[11px] text-stone-400 leading-snug">
        {calmLights ? calmCaption : caption}
      </p>
    </div>
  );
};

/**
 * Static-flecked B&W Cathode Screen showing silent-film pendulum gears
 * for Part B: The Glass-Spine Watch Shutter.
 */
export const PendulumGearsCathodeScreen: React.FC<HandCathodeProps> = ({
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

    const drawGear = (cx: number, cy: number, r: number, teeth: number, rot: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.beginPath();
      const step = (Math.PI * 2) / teeth;
      for (let i = 0; i < teeth; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.25;
        const a2 = a0 + step * 0.55;
        const a3 = a0 + step * 0.78;
        if (i === 0) ctx.moveTo(Math.cos(a0) * (r - 6), Math.sin(a0) * (r - 6));
        else ctx.lineTo(Math.cos(a0) * (r - 6), Math.sin(a0) * (r - 6));
        ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
        ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
        ctx.lineTo(Math.cos(a3) * (r - 6), Math.sin(a3) * (r - 6));
      }
      ctx.closePath();
      ctx.fillStyle = '#3f3f46';
      ctx.fill();
      ctx.strokeStyle = '#d4d4d8';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
      ctx.fillStyle = '#111114';
      ctx.fill();
      ctx.restore();
    };

    const drawFrame = (timeSec: number, isStatic: boolean) => {
      ctx.fillStyle = '#0e0f13';
      ctx.fillRect(0, 0, w, h);

      const swing = isStatic ? 0.28 : Math.sin(timeSec * 1.4) * 0.44;
      const rot = isStatic ? 0.3 : timeSec * 0.52;

      // Twin meshed escapement gears
      drawGear(114, 62, 34, 12, rot);
      drawGear(174, 86, 26, 10, -rot * 1.2 + 0.15);

      // Silent-film swinging pendulum rod & brass/silver bob
      const px = w * 0.5;
      const py = 20;
      const len = 118;
      const bx = px + Math.sin(swing) * len;
      const by = py + Math.cos(swing) * len;

      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(bx, by);
      ctx.stroke();

      ctx.fillStyle = '#d4d4d8';
      ctx.beginPath();
      ctx.arc(bx, by, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Static flecks & scanlines
      if (!isStatic) {
        for (let i = 0; i < 110; i++) {
          const v = Math.random() > 0.5 ? 230 : 30;
          ctx.fillStyle = `rgba(${v},${v},${v},0.1)`;
          ctx.fillRect(Math.random() * w, Math.random() * h, 2, 1.5);
        }
      }

      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      for (let y = 0; y < h; y += 3) {
        ctx.fillRect(0, y, w, 1);
      }

      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.2, w * 0.5, h * 0.5, w * 0.64);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.74)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    };

    if (calmLights) {
      drawFrame(0, true);
      return;
    }

    const tick = (now: number) => {
      drawFrame((now - startTs) / 1000, false);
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
        <span className="text-stone-500 shrink-0">CRT · GEARS</span>
      </div>
      <div className="rounded-lg p-1.5 bg-gradient-to-b from-stone-800 via-stone-900 to-stone-950 border border-stone-700">
        <canvas
          ref={canvasRef}
          width={300}
          height={174}
          className="w-full h-auto block rounded-md bg-black border border-stone-950"
          aria-label="Static-flecked monochrome cathode monitor showing silent-film pendulum gears"
        />
      </div>
      <p className="text-[11px] text-stone-400 leading-snug">
        {calmLights ? calmCaption : caption}
      </p>
    </div>
  );
};
