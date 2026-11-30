/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Procedural 100% HTML5 Canvas B&W Cathode Screens for Heart Chamber III
 * and The Watch-Captain's Shutter Post. Zero external video embeds.
 * Honors Calm Lights & prefers-reduced-motion (WCAG 2.3.1 safe).
 */

import React, { useEffect, useRef } from 'react';

interface CathodeScreenProps {
  calmLights: boolean;
  label: string;
  caption: string;
  calmCaption: string;
}

/**
 * 1922 Nosferatu / 1925 Phantom of the Opera inspired chiaroscuro
 * gothic stone archway & swinging iron lantern shadow vignette.
 */
export const GothicArchCathodeScreen: React.FC<CathodeScreenProps> = ({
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

    const drawFrame = (timeSec: number, isStatic: boolean) => {
      // Deep silver-nitrate shadow ground
      ctx.fillStyle = '#070709';
      ctx.fillRect(0, 0, w, h);

      // Slow swinging lantern angle (smooth 0.35 Hz pendulum, zero flash)
      const swing = isStatic ? 0.18 : Math.sin(timeSec * 1.45) * 0.42;
      const pivotX = w * 0.5;
      const pivotY = 18;
      const chainLen = 62;
      const lanternX = pivotX + Math.sin(swing) * chainLen;
      const lanternY = pivotY + Math.cos(swing) * chainLen;

      // Chiaroscuro light cone cast from swinging lantern across back stone wall
      const coneGrad = ctx.createRadialGradient(
        lanternX,
        lanternY,
        4,
        lanternX,
        lanternY + 26,
        155
      );
      coneGrad.addColorStop(0, 'rgba(244, 244, 245, 0.85)');
      coneGrad.addColorStop(0.24, 'rgba(212, 212, 216, 0.36)');
      coneGrad.addColorStop(0.65, 'rgba(82, 82, 91, 0.14)');
      coneGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = coneGrad;
      ctx.fillRect(0, 0, w, h);

      // Back wall stone masonry courses
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.16)';
      ctx.lineWidth = 1;
      for (let row = 28; row < h; row += 22) {
        ctx.beginPath();
        ctx.moveTo(0, row);
        ctx.lineTo(w, row);
        ctx.stroke();
        const offset = (row / 22) % 2 === 0 ? 0 : 24;
        for (let col = offset; col < w; col += 48) {
          ctx.beginPath();
          ctx.moveTo(col, row);
          ctx.lineTo(col, row + 22);
          ctx.stroke();
        }
      }

      // Dramatic elongated expressionist shadow of the gothic arch shifting opposite the lantern
      const shadowShiftX = -Math.sin(swing) * 34;
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h);
      ctx.lineTo(w * 0.78 + shadowShiftX, h);
      ctx.lineTo(w * 0.78 + shadowShiftX, h * 0.54);
      ctx.quadraticCurveTo(w * 0.74 + shadowShiftX, h * 0.16, w * 0.5 + shadowShiftX, h * 0.12);
      ctx.quadraticCurveTo(w * 0.26 + shadowShiftX, h * 0.16, w * 0.22 + shadowShiftX, h * 0.54);
      ctx.lineTo(w * 0.22 + shadowShiftX, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Foreground Pointed Gothic Stone Archway Silhouette
      ctx.save();
      ctx.fillStyle = '#0d0d10';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h);
      ctx.lineTo(w * 0.82, h);
      ctx.lineTo(w * 0.82, h * 0.58);
      ctx.quadraticCurveTo(w * 0.8, h * 0.22, w * 0.5, h * 0.1);
      ctx.quadraticCurveTo(w * 0.2, h * 0.22, w * 0.18, h * 0.58);
      ctx.lineTo(w * 0.18, h);
      ctx.closePath();
      ctx.fill();

      // Rim highlight along the pointed gothic arch
      ctx.strokeStyle = 'rgba(228, 228, 231, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.18, h);
      ctx.lineTo(w * 0.18, h * 0.58);
      ctx.quadraticCurveTo(w * 0.2, h * 0.22, w * 0.5, h * 0.1);
      ctx.quadraticCurveTo(w * 0.8, h * 0.22, w * 0.82, h * 0.58);
      ctx.lineTo(w * 0.82, h);
      ctx.stroke();
      ctx.restore();

      // Swinging Iron Lantern & Chain
      ctx.strokeStyle = '#d4d4d8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(lanternX, lanternY - 9);
      ctx.stroke();

      // Lantern cage
      ctx.save();
      ctx.translate(lanternX, lanternY);
      ctx.rotate(-swing * 0.45);
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-8, -9);
      ctx.lineTo(8, -9);
      ctx.lineTo(6, 11);
      ctx.lineTo(-6, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lantern bright monochrome flame core
      ctx.fillStyle = '#fafafa';
      ctx.beginPath();
      ctx.ellipse(0, 1, 3.2, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Horizontal CRT scanlines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      for (let y = 0; y < h; y += 3) {
        ctx.fillRect(0, y, w, 1);
      }

      // Silver-nitrate film grain (frozen when Calm Lights active)
      if (!isStatic) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
        for (let i = 0; i < 60; i++) {
          ctx.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4);
        }
        const hairX = ((timeSec * 23) % (w + 90)) - 45;
        ctx.strokeStyle = 'rgba(244, 244, 245, 0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(hairX, 0);
        ctx.lineTo(hairX + 1.5, h);
        ctx.stroke();
      }

      // Deep nitrate vignette
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.24, w * 0.5, h * 0.5, w * 0.64);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.72)');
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
    <div className="rounded-xl bg-[#0d0e12] border border-stone-700/90 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-stone-400">
        <span className="truncate">{label}</span>
        <span className="text-stone-500 shrink-0">1922 · B&amp;W</span>
      </div>
      <div className="relative rounded-lg p-1.5 bg-gradient-to-b from-stone-800 via-stone-900 to-stone-950 border border-stone-700">
        <canvas
          ref={canvasRef}
          width={320}
          height={186}
          className="w-full h-auto block rounded-md bg-black border border-stone-950"
          aria-label="Monochrome gothic stone archway and swinging lantern shadow cathode screen"
        />
      </div>
      <p className="text-[11px] text-stone-400 leading-snug">
        {calmLights ? calmCaption : caption}
      </p>
    </div>
  );
};

/**
 * Snowy B&W Cathode Monitor displaying vintage silent-film clock hands
 * for Part B: The Watch-Captain's Shutter Post.
 */
export const ShutterClockCathodeScreen: React.FC<CathodeScreenProps> = ({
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

    const drawClockFrame = (timeSec: number, isStatic: boolean) => {
      ctx.fillStyle = '#101014';
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const r = 64;

      // Silent-film clock dial
      const dialGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
      dialGrad.addColorStop(0, '#e4e4e7');
      dialGrad.addColorStop(0.75, '#a1a1aa');
      dialGrad.addColorStop(1, '#52525b');
      ctx.fillStyle = dialGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 4;
      ctx.stroke();

      // 12 tick marks around dial
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const inner = i % 3 === 0 ? r - 14 : r - 9;
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = i % 3 === 0 ? 2.6 : 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3));
        ctx.stroke();
      }

      // Smoothly advancing silent-film clock hands (zero abrupt strobe)
      const minuteAngle = isStatic ? -Math.PI * 0.25 : -Math.PI * 0.5 + timeSec * 0.55;
      const hourAngle = isStatic ? Math.PI * 0.72 : Math.PI * 0.65 + timeSec * 0.08;

      // Hour hand
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(hourAngle) * 34, cy + Math.sin(hourAngle) * 34);
      ctx.stroke();

      // Minute hand
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(minuteAngle) * 48, cy + Math.sin(minuteAngle) * 48);
      ctx.stroke();

      // Center brass/silver pin
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Gentle CRT snow & scanlines
      if (!isStatic) {
        for (let s = 0; s < 130; s++) {
          const v = Math.random() > 0.5 ? 235 : 35;
          ctx.fillStyle = `rgba(${v},${v},${v},0.11)`;
          ctx.fillRect(Math.random() * w, Math.random() * h, 2, 1.5);
        }
      }

      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      for (let y = 0; y < h; y += 3) {
        ctx.fillRect(0, y, w, 1);
      }

      const vig = ctx.createRadialGradient(cx, cy, w * 0.2, cx, cy, w * 0.62);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.74)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    };

    if (calmLights) {
      drawClockFrame(0, true);
      return;
    }

    const tick = (now: number) => {
      drawClockFrame((now - startTs) / 1000, false);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights]);

  return (
    <div className="rounded-xl bg-[#0d0e12] border border-stone-700/90 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-stone-400">
        <span className="truncate">{label}</span>
        <span className="text-stone-500 shrink-0">CRT · SNOW</span>
      </div>
      <div className="rounded-lg p-1.5 bg-gradient-to-b from-stone-800 via-stone-900 to-stone-950 border border-stone-700">
        <canvas
          ref={canvasRef}
          width={300}
          height={174}
          className="w-full h-auto block rounded-md bg-black border border-stone-950"
          aria-label="Snowy monochrome cathode monitor showing vintage silent-film clock hands"
        />
      </div>
      <p className="text-[11px] text-stone-400 leading-snug">
        {calmLights ? calmCaption : caption}
      </p>
    </div>
  );
};
