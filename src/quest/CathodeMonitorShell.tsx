/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { QuestLang } from './questConfig';

export interface CathodeMonitorProps {
  calmLights: boolean;
  label: string;
  caption: string;
  calmCaption: string;
  lang?: QuestLang;
}

export interface CathodeMonitorShellProps extends CathodeMonitorProps {
  width?: number;
  height?: number;
  accentColor?: string;
  channelCode?: string;
  smpteIntervalSec?: number;
  renderScene: (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    tSec: number,
    isStatic: boolean,
  ) => void;
}

/**
 * Custom Retina-crisp riveted Kintsugi-brass & curved-glass CRT television icon.
 * Replaces any generic or low-detail monitor badge across The Living Arch.
 */
export const CathodeTvIcon: React.FC<{
  className?: string;
  accentColor?: string;
  title?: string;
}> = ({ className = 'h-6 w-7 shrink-0', accentColor = '#d4a94d', title }) => {
  const uid = useId();
  const caseId = `crtBrassCase-${uid}`;
  const glowId = `crtGlassGlow-${uid}`;
  const glareId = `crtGlareArc-${uid}`;

  return (
  <svg
    viewBox="0 0 44 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden={title ? undefined : true}
    role={title ? 'img' : undefined}
  >
    {title ? <title>{title}</title> : null}
    <defs>
      <linearGradient id={caseId} x1="2" y1="3" x2="42" y2="33" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6b5128" />
        <stop offset="35%" stopColor="#352817" />
        <stop offset="72%" stopColor="#1e170f" />
        <stop offset="100%" stopColor="#5c4420" />
      </linearGradient>
      <radialGradient id={glowId} cx="42%" cy="40%" r="62%">
        <stop offset="0%" stopColor={accentColor} stopOpacity="0.48" />
        <stop offset="55%" stopColor="#1c1812" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#090705" />
      </radialGradient>
      <linearGradient id={glareId} x1="7" y1="8" x2="26" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fff7df" stopOpacity="0.42" />
        <stop offset="100%" stopColor="#fff7df" stopOpacity="0" />
      </linearGradient>
    </defs>

    {/* Brass dipole antenna rabbit-ears */}
    <path d="M16 6 L11 1.5" stroke="#c89f4e" strokeWidth="1.35" strokeLinecap="round" />
    <path d="M22 6 L27 1.5" stroke="#c89f4e" strokeWidth="1.35" strokeLinecap="round" />
    <circle cx="11" cy="1.5" r="1.15" fill="#f0d283" />
    <circle cx="27" cy="1.5" r="1.15" fill="#f0d283" />

    {/* Outer riveted Kintsugi-brass CRT cabinet */}
    <rect
      x="2.2"
      y="5.5"
      width="39.6"
      height="26.5"
      rx="4.2"
      fill={`url(#${caseId})`}
      stroke="#c79e4a"
      strokeWidth="1.4"
    />
    {/* Kintsugi gold seam crack across top-left chassis */}
    <path
      d="M3 10.5 L6.5 11.4 L8.4 9.5"
      stroke="#f2d586"
      strokeWidth="0.75"
      strokeOpacity="0.78"
      strokeLinecap="round"
    />
    <path
      d="M36 29.8 L38.5 27.6 L41 28.4"
      stroke="#f2d586"
      strokeWidth="0.7"
      strokeOpacity="0.65"
      strokeLinecap="round"
    />

    {/* Corner brass rivets */}
    <circle cx="5.1" cy="8.4" r="1.05" fill="#e5c068" />
    <circle cx="38.9" cy="8.4" r="1.05" fill="#e5c068" />
    <circle cx="5.1" cy="29.1" r="1.05" fill="#e5c068" />
    <circle cx="38.9" cy="29.1" r="1.05" fill="#e5c068" />

    {/* Curved glass cathode screen recess */}
    <rect
      x="6.5"
      y="9"
      width="24.5"
      height="19.5"
      rx="4.8"
      fill={`url(#${glowId})`}
      stroke="#967437"
      strokeWidth="1.1"
    />

    {/* Subtle architectural arch silhouette inside tube */}
    <path
      d="M12.2 26.2 V18.5 C12.2 14.3 15.1 11.8 18.75 11.8 C22.4 11.8 25.3 14.3 25.3 18.5 V26.2"
      stroke="#f5dba0"
      strokeOpacity="0.58"
      strokeWidth="1.15"
    />
    <circle cx="18.75" cy="18.8" r="2.7" stroke={accentColor} strokeOpacity="0.75" strokeWidth="1" />

    {/* Fine CRT scanlines */}
    <path
      d="M8.5 13 H29 M8.2 16 H29.3 M8.2 19 H29.3 M8.2 22 H29.3 M8.5 25 H29"
      stroke="#000000"
      strokeOpacity="0.28"
      strokeWidth="0.7"
    />

    {/* Convex glass glare reflection */}
    <path
      d="M9.5 12.2 C12.4 10.2 17.8 9.9 22.8 10.6 C18.2 12.4 13.6 14.8 10.1 18.1 C8.9 16.3 8.8 13.8 9.5 12.2 Z"
      fill={`url(#${glareId})`}
    />

    {/* Right-hand brass rotary Gain & V-Hold knobs + speaker louvers */}
    <circle cx="35.6" cy="12.5" r="2.35" fill="#22190f" stroke="#d4ab55" strokeWidth="1" />
    <path d="M35.6 12.5 L36.8 11.1" stroke="#f5dc93" strokeWidth="0.95" strokeLinecap="round" />

    <circle cx="35.6" cy="18.6" r="2.35" fill="#22190f" stroke="#d4ab55" strokeWidth="1" />
    <path d="M35.6 18.6 L34.3 17.5" stroke="#f5dc93" strokeWidth="0.95" strokeLinecap="round" />

    <path
      d="M33.2 23.4 H38 M33.2 25.3 H38 M33.2 27.2 H38"
      stroke="#b99043"
      strokeWidth="0.85"
      strokeLinecap="round"
    />

    {/* Brass cabinet feet */}
    <path d="M10 32 L8.6 34.4 M34 32 L35.4 34.4" stroke="#b99043" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
  );
};

const SMPTE_TOP_BARS = [
  '#B4B4B4', // 75% White / Silver
  '#B4B410', // 75% Yellow
  '#10B4B4', // 75% Cyan
  '#10B410', // 75% Green
  '#B410B4', // 75% Magenta
  '#B41010', // 75% Red
  '#1010B4', // 75% Blue
];

const SMPTE_CASTELLATIONS = [
  '#1010B4',
  '#131313',
  '#B410B4',
  '#131313',
  '#10B4B4',
  '#131313',
  '#B4B4B4',
];

/**
 * Smooth upward-rolling SMPTE 75% NTSC Color Bar test pattern with lower
 * -I / White / +Q / PLUGE strip, thick horizontal blanking bar, and subtle
 * analog RGB color-phase shift. Strictly smooth (<0.6 Hz, zero strobe).
 */
export function drawSmpteRollOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  phaseShift: number,
): void {
  const clamped = Math.max(0, Math.min(1, progress));
  // Gentle sine envelope so entry/exit never snap or flash
  const envelope = Math.sin(clamped * Math.PI);
  const alpha = Math.min(0.84, envelope * 1.15);
  if (alpha <= 0.01) return;

  const blankingH = Math.round(h * 0.11);
  const patternH = h;
  // Scroll smoothly upward from below frame (y = h) to above frame (y = -(patternH + blankingH))
  const totalTravel = h + patternH + blankingH;
  const topY = h - clamped * totalTravel;

  const topBarsH = Math.round(patternH * 0.67);
  const castH = Math.round(patternH * 0.08);
  const plugeH = patternH - topBarsH - castH;
  const barW = w / 7;

  ctx.save();

  // Subtle horizontal analog color-phase shift during vertical roll
  const hDrift = Math.sin(clamped * Math.PI * 2) * phaseShift;

  // 1. Thick black horizontal blanking bar leading the SMPTE frame
  ctx.globalAlpha = Math.min(0.94, alpha * 1.12);
  ctx.fillStyle = '#070605';
  ctx.fillRect(0, topY - blankingH, w, blankingH);
  // Subtle analog VITC / sync pulse ticks inside blanking interval
  ctx.fillStyle = 'rgba(220, 212, 190, 0.28)';
  for (let i = 0; i < 14; i += 2) {
    ctx.fillRect(10 + i * (w / 16), topY - blankingH + 3, w / 28, 1.5);
  }

  // 2. Main SMPTE 75% NTSC Color Bar pattern
  ctx.globalAlpha = alpha;
  for (let i = 0; i < 7; i += 1) {
    const x = i * barW + hDrift;
    ctx.fillStyle = SMPTE_TOP_BARS[i];
    ctx.fillRect(x - 0.5, topY, barW + 1.2, topBarsH);

    ctx.fillStyle = SMPTE_CASTELLATIONS[i];
    ctx.fillRect(x - 0.5, topY + topBarsH, barW + 1.2, castH);
  }

  // 3. Lower -I / 100% White / +Q / Black / PLUGE calibration strip
  const plugeY = topY + topBarsH + castH;
  const qW = (w * 5) / 28; // First 4 blocks span 5/7 of width
  const plugeSections: Array<{ x: number; width: number; color: string }> = [
    { x: 0, width: qW, color: '#00214C' }, // -I
    { x: qW, width: qW, color: '#E8E6DC' }, // 100% White
    { x: qW * 2, width: qW, color: '#32006A' }, // +Q
    { x: qW * 3, width: qW, color: '#111111' }, // Black
    { x: qW * 4, width: barW / 3, color: '#060606' }, // PLUGE -4 IRE
    { x: qW * 4 + barW / 3, width: barW / 3, color: '#111111' }, // PLUGE 0 IRE
    { x: qW * 4 + (barW * 2) / 3, width: barW / 3, color: '#1E1E1E' }, // PLUGE +4 IRE
    { x: qW * 4 + barW, width: w - (qW * 4 + barW), color: '#111111' }, // Black
  ];
  for (const sec of plugeSections) {
    ctx.fillStyle = sec.color;
    ctx.fillRect(sec.x + hDrift, plugeY, sec.width + 1, plugeH);
  }

  // 4. Subtle RGB chromatic phase-shift edge ghosts (warm red right, cyan left)
  const rgbOffset = Math.max(1.2, Math.abs(phaseShift) * 1.15);
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = alpha * 0.24;
  ctx.fillStyle = '#ff3828';
  ctx.fillRect(hDrift + rgbOffset, topY, w, 3);
  ctx.fillStyle = '#28e6ff';
  ctx.fillRect(hDrift - rgbOffset, topY + topBarsH - 2, w, 3);

  // 5. Trailing dark sync-lock bar at bottom of SMPTE roll
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = Math.min(0.92, alpha * 1.1);
  ctx.fillStyle = '#080706';
  ctx.fillRect(0, topY + patternH, w, Math.round(blankingH * 0.72));

  // Subtle horizontal analog tracking tear band along bottom edge
  const tearGrad = ctx.createLinearGradient(0, topY + patternH - 8, 0, topY + patternH + 6);
  tearGrad.addColorStop(0, 'rgba(255, 240, 200, 0)');
  tearGrad.addColorStop(0.5, 'rgba(255, 232, 180, 0.22)');
  tearGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = tearGrad;
  ctx.fillRect(0, topY + patternH - 8, w, 14);

  ctx.restore();
}

/**
 * Curved-glass CRT finish: shadow-mask scanlines, subtle RGB phosphor triad texture,
 * convex specular reflection arc, and warm tube corner vignette.
 */
export function drawCrtGlassFinish(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  isStatic: boolean,
  accentColor = '#d4a94d',
): void {
  ctx.save();

  // Subtle horizontal shadow-mask scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.17)';
  for (let y = 0; y < h; y += 2.5) {
    ctx.fillRect(0, y, w, 1);
  }

  // Ultra-subtle phosphor vertical aperture shadow mask
  ctx.fillStyle = 'rgba(255, 236, 196, 0.025)';
  for (let x = 0; x < w; x += 4) {
    ctx.fillRect(x, 0, 1, h);
  }

  // Slow, calm analog phosphor hum band (<0.2 Hz, WCAG-safe)
  if (!isStatic) {
    const humY = ((tSec * 14) % (h + 56)) - 28;
    const humGrad = ctx.createLinearGradient(0, humY - 18, 0, humY + 18);
    humGrad.addColorStop(0, 'rgba(255, 236, 194, 0)');
    humGrad.addColorStop(0.5, 'rgba(255, 236, 194, 0.045)');
    humGrad.addColorStop(1, 'rgba(255, 236, 194, 0)');
    ctx.fillStyle = humGrad;
    ctx.fillRect(0, humY - 18, w, 36);
  }

  // Convex curved-glass specular reflection arc (top-left)
  const glare = ctx.createLinearGradient(0, 0, w * 0.55, h * 0.48);
  glare.addColorStop(0, 'rgba(255, 248, 226, 0.16)');
  glare.addColorStop(0.45, 'rgba(255, 244, 214, 0.05)');
  glare.addColorStop(1, 'rgba(255, 244, 214, 0)');
  ctx.fillStyle = glare;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.68, 0);
  ctx.quadraticCurveTo(w * 0.28, h * 0.22, 0, h * 0.56);
  ctx.closePath();
  ctx.fill();

  // Warm CRT tube corner vignette
  const vignette = ctx.createRadialGradient(
    w * 0.5,
    h * 0.48,
    Math.min(w, h) * 0.28,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.68,
  );
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(0.72, 'rgba(10, 7, 4, 0.26)');
  vignette.addColorStop(1, 'rgba(5, 3, 2, 0.78)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  // Subtle curved inner phosphor rim highlight
  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.14;
  ctx.lineWidth = 2;
  ctx.strokeRect(1.5, 1.5, w - 3, h - 3);

  ctx.restore();
}

const RotaryBrassKnob: React.FC<{
  label: string;
  angleDeg: number;
  title: string;
  onClick: () => void;
}> = ({ label, angleDeg, title, onClick }) => {
  const knobId = `knobFace-${useId()}`;
  return (
  <button
    type="button"
    onClick={onClick}
    title={title}
    aria-label={`${label} — ${title}`}
    className="group flex flex-col items-center gap-0.5 rounded-md px-1 py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
  >
    <svg viewBox="0 0 36 36" className="h-7 w-7 drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]">
      <defs>
        <radialGradient id={knobId} cx="36%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#ecd087" />
          <stop offset="48%" stopColor="#9c7834" />
          <stop offset="85%" stopColor="#3c2d15" />
          <stop offset="100%" stopColor="#1e160a" />
        </radialGradient>
      </defs>
      {/* Knurled outer brass bezel ticks */}
      <circle cx="18" cy="18" r="15.5" fill="#17110a" stroke="#b98e3d" strokeWidth="1.2" strokeDasharray="2.2 2.2" />
      {/* Inner turned brass dial */}
      <g transform={`rotate(${angleDeg} 18 18)`}>
        <circle
          cx="18"
          cy="18"
          r="11.5"
          fill={`url(#${knobId})`}
          stroke="#f0d388"
          strokeWidth="0.9"
          className="transition-opacity group-hover:opacity-95"
        />
        <circle cx="18" cy="18" r="7.2" fill="#23190d" stroke="#c89e49" strokeWidth="0.7" />
        <line x1="18" y1="18" x2="18" y2="7.8" stroke="#fff0bf" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
    <span className="font-mono text-[8px] font-bold tracking-[0.16em] text-amber-200/80 group-hover:text-amber-100">
      {label}
    </span>
  </button>
  );
};

export const CathodeMonitorShell: React.FC<CathodeMonitorShellProps> = ({
  calmLights,
  label,
  caption,
  calmCaption,
  lang,
  width = 320,
  height = 188,
  accentColor = '#d4a94d',
  channelCode = 'CRT · 1927',
  smpteIntervalSec = 21,
  renderScene,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderSceneRef = useRef(renderScene);
  renderSceneRef.current = renderScene;

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [knobStep, setKnobStep] = useState(0);
  const [staticTestCard, setStaticTestCard] = useState(false);

  // Refs for smooth SMPTE roll triggering without restarting the rAF loop
  const manualRollStartMsRef = useRef<number | null>(null);
  const isStaticRef = useRef(false);

  const isStatic = calmLights || prefersReducedMotion;
  isStaticRef.current = isStatic;

  const tuneTooltip =
    lang === 'es'
      ? 'Sintonizar Tubo · Ajuste de Sincronía Vertical (V-Hold)'
      : lang === 'en'
        ? 'Tune Cathode Hold · Vertical Sync (V-Hold)'
        : 'Tune Cathode Hold / Sintonizar Tubo';

  const vHoldBadge =
    lang === 'es' ? 'Sintonizar Tubo' : lang === 'en' ? 'Tune Cathode Hold' : 'Tune / Sintonizar';

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  const handleTuneHold = useCallback(() => {
    setKnobStep((prev) => (prev + 1) % 12);
    if (isStaticRef.current) {
      // Static accessible preview toggle when Calm Lights / Reduced Motion is active
      setStaticTestCard((prev) => !prev);
      return;
    }
    manualRollStartMsRef.current = performance.now();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const rollDurationSec = 3.4; // Smooth upward sweep (< 0.3 Hz, WCAG 2.3.1 safe)
    const safeInterval = Math.max(18, Math.min(25, smpteIntervalSec));

    const drawFrame = (tSec: number, smpteProgress: number | null) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Subtle analog vertical displacement when SMPTE test pattern rolls through
      ctx.save();
      if (smpteProgress !== null) {
        const phaseWave = Math.sin(smpteProgress * Math.PI * 2);
        ctx.translate(phaseWave * 1.4, Math.sin(smpteProgress * Math.PI) * -3.5);
      }
      renderSceneRef.current(ctx, width, height, tSec, isStatic);
      ctx.restore();

      if (smpteProgress !== null) {
        drawSmpteRollOverlay(ctx, width, height, smpteProgress, 2.2);
      }

      drawCrtGlassFinish(ctx, width, height, tSec, isStatic, accentColor);
    };

    if (isStatic) {
      // Single pristine high-resolution frame; zero rAF loop active
      drawFrame(0, staticTestCard ? 0.5 : null);
      return undefined;
    }

    let rafId = 0;
    const startMs = performance.now();
    // Stagger initial auto-roll slightly based on interval so multiple monitors don't sync identically
    const firstRollOffset = safeInterval * 0.72;

    const tick = (nowMs: number) => {
      const elapsedSec = (nowMs - startMs) / 1000;
      let smpteProgress: number | null = null;

      // Manual click-to-tune SMPTE roll takes priority
      if (manualRollStartMsRef.current !== null) {
        const manualElapsed = (nowMs - manualRollStartMsRef.current) / 1000;
        if (manualElapsed >= 0 && manualElapsed <= rollDurationSec) {
          smpteProgress = manualElapsed / rollDurationSec;
        } else if (manualElapsed > rollDurationSec) {
          manualRollStartMsRef.current = null;
        }
      }

      // Periodic automatic upward-rolling SMPTE sweep every 18-25s
      if (smpteProgress === null && elapsedSec > firstRollOffset) {
        const cyclePos = (elapsedSec - firstRollOffset) % safeInterval;
        if (cyclePos <= rollDurationSec) {
          smpteProgress = cyclePos / rollDurationSec;
        }
      }

      drawFrame(elapsedSec, smpteProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [accentColor, height, isStatic, smpteIntervalSec, staticTestCard, width]);

  const gainAngle = -35 + knobStep * 28;
  const vHoldAngle = 20 + knobStep * 42;

  return (
    <div className="relative overflow-hidden rounded-xl border border-amber-500/45 bg-gradient-to-b from-[#2b2013] via-[#18120c] to-[#0f0b07] p-3 shadow-[0_14px_34px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(244,211,132,0.28)]">
      {/* Riveted Kintsugi-brass corner rivets & subtle gold seam cracks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 rounded-full border border-amber-200/70 bg-gradient-to-br from-amber-200 via-amber-500 to-stone-900 shadow-sm"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 rounded-full border border-amber-200/70 bg-gradient-to-br from-amber-200 via-amber-500 to-stone-900 shadow-sm"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 rounded-full border border-amber-200/70 bg-gradient-to-br from-amber-200 via-amber-500 to-stone-900 shadow-sm"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1.5 bottom-1.5 h-2 w-2 rounded-full border border-amber-200/70 bg-gradient-to-br from-amber-200 via-amber-500 to-stone-900 shadow-sm"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 360 16"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-0 left-0 h-3 w-full opacity-55"
      >
        <path
          d="M14 2 L46 6 L72 3 M276 2 L302 7 L344 3"
          fill="none"
          stroke="#f0cf7d"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </svg>

      {/* Monitor brass header bar with custom Retina CRT icon & channel stamp */}
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-2">
          <CathodeTvIcon className="h-5 w-6 shrink-0" accentColor={accentColor} />
          <span className="truncate font-mono text-[10px] font-bold tracking-[0.17em] text-amber-200/95 uppercase">
            {label}
          </span>
        </div>
        <button
          type="button"
          onClick={handleTuneHold}
          title={tuneTooltip}
          aria-label={tuneTooltip}
          className="shrink-0 rounded border border-amber-400/40 bg-[#1a130b]/90 px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.12em] text-amber-200/85 uppercase transition-colors hover:border-amber-300/80 hover:bg-amber-900/40 hover:text-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
        >
          {channelCode}
        </button>
      </div>

      {/* Main CRT bezel: curved glass tube + brass rotary control strip */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
        {/* Clickable curved-glass CRT housing */}
        <button
          type="button"
          onClick={handleTuneHold}
          title={tuneTooltip}
          aria-label={`${label} — ${tuneTooltip}`}
          className="group relative flex-1 overflow-hidden rounded-[14px] border-2 border-amber-700/60 bg-[#070605] p-1 text-left shadow-[inset_0_4px_16px_rgba(0,0,0,0.95),0_0_0_1px_rgba(244,210,126,0.22)] transition-colors hover:border-amber-400/75 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80"
        >
          <div className="relative overflow-hidden rounded-[10px] bg-black">
            <canvas
              ref={canvasRef}
              width={width}
              height={height}
              className="block h-auto w-full rounded-[10px]"
            />
            {/* Convex CRT glass rim sheen overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[10px] shadow-[inset_0_0_22px_rgba(0,0,0,0.78),inset_0_1px_2px_rgba(255,244,214,0.26)]"
            />
          </div>
        </button>

        {/* Riveted brass side rotary panel: Gain, V-Hold & speaker grille */}
        <div className="flex shrink-0 flex-row items-center justify-around gap-2 rounded-lg border border-amber-600/35 bg-gradient-to-b from-[#23190f] to-[#120d08] px-2 py-1.5 shadow-[inset_0_1px_0_rgba(244,210,126,0.2)] sm:w-14 sm:flex-col sm:justify-between sm:px-1.5 sm:py-2">
          <RotaryBrassKnob label="GAIN" angleDeg={gainAngle} title={tuneTooltip} onClick={handleTuneHold} />
          <RotaryBrassKnob label="V-HOLD" angleDeg={vHoldAngle} title={tuneTooltip} onClick={handleTuneHold} />

          {/* Perforated brass speaker grille */}
          <div
            aria-hidden="true"
            className="hidden w-full flex-col gap-1 px-1 pt-0.5 opacity-70 sm:flex"
          >
            <span className="block h-0.5 w-full rounded-full bg-amber-300/35" />
            <span className="block h-0.5 w-full rounded-full bg-amber-300/25" />
            <span className="block h-0.5 w-full rounded-full bg-amber-300/35" />
          </div>
        </div>
      </div>

      {/* Caption & subtle interactive V-Hold tune hint */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-0.5">
        <p className="text-[11px] leading-snug text-stone-300/90">
          {isStatic ? calmCaption : caption}
        </p>
        <button
          type="button"
          onClick={handleTuneHold}
          title={tuneTooltip}
          className="font-mono text-[9px] tracking-[0.12em] text-amber-300/75 uppercase underline decoration-amber-400/40 underline-offset-2 transition-colors hover:text-amber-200"
        >
          {vHoldBadge}
        </button>
      </div>
    </div>
  );
};
