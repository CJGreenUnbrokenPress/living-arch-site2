/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useCallback } from 'react';
import { CathodeMonitorShell, type CathodeMonitorProps } from './CathodeMonitorShell';

/**
 * Render a deep celestial star-chart nebula backdrop with translucent volumetric
 * cosmic clouds, faint cartographic coordinate arcs, constellation tracery, and
 * multi-magnitude stars.
 */
function drawStarChartNebula(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  isStatic: boolean,
): void {
  // Deep midnight-cobalt void base
  const sky = ctx.createRadialGradient(w * 0.5, h * 0.45, 14, w * 0.5, h * 0.5, w * 0.72);
  sky.addColorStop(0, '#10213d');
  sky.addColorStop(0.45, '#0b1428');
  sky.addColorStop(0.82, '#070b16');
  sky.addColorStop(1, '#04060c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Layered translucent volumetric nebula clouds (indigo, teal, dusty rose-gold)
  const drift = isStatic ? 0 : Math.sin(t * 0.32) * 5;
  const clouds = [
    { x: w * 0.28 + drift, y: h * 0.34, r: 95, c0: 'rgba(54, 118, 178, 0.24)', c1: 'rgba(20, 44, 88, 0)' },
    { x: w * 0.72 - drift, y: h * 0.62, r: 90, c0: 'rgba(116, 68, 152, 0.22)', c1: 'rgba(32, 18, 56, 0)' },
    { x: w * 0.54, y: h * 0.44, r: 74, c0: 'rgba(196, 142, 68, 0.14)', c1: 'rgba(84, 54, 22, 0)' },
    { x: w * 0.18, y: h * 0.72, r: 64, c0: 'rgba(38, 134, 146, 0.16)', c1: 'rgba(12, 48, 58, 0)' },
  ];
  for (const c of clouds) {
    const g = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, c.r);
    g.addColorStop(0, c.c0);
    g.addColorStop(1, c.c1);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine engraved celestial star-chart coordinate grid (meridians & parallels)
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 194, 232, 0.11)';
  ctx.lineWidth = 0.7;
  for (const rx of [w * 0.24, w * 0.42, w * 0.62]) {
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.5, rx, h * 0.56, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let row = 1; row <= 3; row += 1) {
    const y = (h * row) / 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(w * 0.5, y + (row - 2) * 14, w, y);
    ctx.stroke();
  }

  // Subtle constellation connecting hairlines (left & right wings)
  const constellations: Array<Array<[number, number]>> = [
    [
      [w * 0.08, h * 0.26],
      [w * 0.16, h * 0.21],
      [w * 0.22, h * 0.34],
      [w * 0.14, h * 0.46],
    ],
    [
      [w * 0.78, h * 0.22],
      [w * 0.86, h * 0.31],
      [w * 0.92, h * 0.24],
      [w * 0.88, h * 0.44],
    ],
  ];
  ctx.strokeStyle = 'rgba(218, 198, 146, 0.22)';
  ctx.lineWidth = 0.75;
  for (const chain of constellations) {
    ctx.beginPath();
    ctx.moveTo(chain[0][0], chain[0][1]);
    for (let i = 1; i < chain.length; i += 1) {
      ctx.lineTo(chain[i][0], chain[i][1]);
    }
    ctx.stroke();
  }

  // Deterministic multi-magnitude starfield with gentle twinkling (<0.4 Hz)
  for (let i = 0; i < 48; i += 1) {
    const sx = ((i * 73.17 + 19) % (w - 12)) + 6;
    const sy = ((i * 41.83 + 11) % (h - 12)) + 6;
    const twinkle = isStatic ? 0.78 : 0.65 + 0.35 * Math.sin(t * 1.15 + i * 1.7);
    const radius = i % 9 === 0 ? 1.55 : i % 3 === 0 ? 1.05 : 0.65;
    ctx.fillStyle =
      i % 5 === 0
        ? `rgba(255, 226, 168, ${twinkle * 0.9})`
        : `rgba(214, 234, 255, ${twinkle * 0.85})`;
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, Math.PI * 2);
    ctx.fill();

    // 4-point diffraction star glint on brightest navigational stars
    if (i % 9 === 0) {
      ctx.strokeStyle = `rgba(255, 240, 200, ${twinkle * 0.55})`;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(sx - 4.5, sy);
      ctx.lineTo(sx + 4.5, sy);
      ctx.moveTo(sx, sy - 4.5);
      ctx.lineTo(sx, sy + 4.5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Brain Chamber III Cathode Monitor:
 * Finely detailed celestial armillary sphere / clockwork planetarium rotating
 * smoothly before a deep star-chart nebula.
 */
export const CelestialOrreryCathodeScreen: React.FC<CathodeMonitorProps> = ({
  calmLights,
  label,
  caption,
  calmCaption,
  lang,
}) => {
  const renderScene = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, tSec: number, isStatic: boolean) => {
      const t = isStatic ? 2.6 : tSec;

      // 1. Deep star-chart nebula backdrop
      drawStarChartNebula(ctx, w, h, t, isStatic);

      const cx = w * 0.5;
      const cy = h * 0.47;
      const R = 58;

      // 2. Ornate curved brass pedestal cradle holding the armillary sphere
      ctx.save();
      const standGrad = ctx.createLinearGradient(cx - 44, cy + 40, cx + 44, h);
      standGrad.addColorStop(0, '#c89b44');
      standGrad.addColorStop(0.5, '#6e4e1d');
      standGrad.addColorStop(1, '#261a09');
      ctx.strokeStyle = standGrad;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, R + 7, Math.PI * 0.22, Math.PI * 0.78, false);
      ctx.stroke();

      // Pedestal stem & base plinth
      ctx.fillStyle = standGrad;
      ctx.fillRect(cx - 4.5, cy + R + 6, 9, h - (cy + R + 6));
      ctx.beginPath();
      ctx.moveTo(cx - 32, h);
      ctx.lineTo(cx - 22, h - 10);
      ctx.lineTo(cx + 22, h - 10);
      ctx.lineTo(cx + 32, h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(248, 214, 134, 0.45)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();

      // 3. Outer graduated brass meridian ring with degree tick engravings
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = '#d4a64c';
      ctx.lineWidth = 3.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, R - 3, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 236, 178, 0.48)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      for (let d = 0; d < 36; d += 1) {
        const a = (d * Math.PI * 2) / 36;
        const inner = d % 3 === 0 ? R - 5.5 : R - 3.2;
        ctx.strokeStyle = 'rgba(252, 224, 152, 0.55)';
        ctx.lineWidth = d % 3 === 0 ? 1.05 : 0.65;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Polar axis spindle passing through the armillary sphere
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.41);
      ctx.strokeStyle = 'rgba(232, 190, 104, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -R - 5);
      ctx.lineTo(0, R + 5);
      ctx.stroke();
      ctx.restore();

      // 5. Smoothly rotating 3D-projected armillary brass rings (equatorial, colures, ecliptic)
      const spinA = t * 0.34;
      const spinB = t * 0.22;

      const rings: Array<{ tilt: number; ryScale: number; radius: number; width: number; color: string }> = [
        { tilt: -0.41, ryScale: 0.28 + Math.cos(spinB) * 0.08, radius: R - 3, width: 2.2, color: '#e6bd68' },
        { tilt: 0.38, ryScale: Math.abs(Math.sin(spinA)) * 0.62 + 0.16, radius: R - 7, width: 1.9, color: '#c4923e' },
        { tilt: 1.16, ryScale: Math.abs(Math.cos(spinA * 0.85)) * 0.55 + 0.18, radius: R - 11, width: 1.5, color: '#9bc4e2' },
        { tilt: -0.41, ryScale: 0.32, radius: R - 20, width: 1.3, color: '#e8c474' },
      ];

      for (const ring of rings) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ring.tilt);
        ctx.beginPath();
        ctx.ellipse(0, 0, ring.radius, ring.radius * ring.ryScale, 0, 0, Math.PI * 2);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.width;
        ctx.stroke();
        ctx.restore();
      }

      // 6. Central gilded clockwork Sun & orbiting metallic planetarium spheres
      // Warm solar halo
      const sunHalo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 28);
      sunHalo.addColorStop(0, 'rgba(255, 232, 160, 0.72)');
      sunHalo.addColorStop(0.45, 'rgba(232, 168, 62, 0.26)');
      sunHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sunHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, Math.PI * 2);
      ctx.fill();

      // Burnished gold sun sphere
      const sunGrad = ctx.createRadialGradient(cx - 3, cy - 3, 1.5, cx, cy, 10.5);
      sunGrad.addColorStop(0, '#fff9de');
      sunGrad.addColorStop(0.5, '#f0be58');
      sunGrad.addColorStop(1, '#7a4d14');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 10.5, 0, Math.PI * 2);
      ctx.fill();

      // Three orbiting metallic clockwork planets on inclined ecliptic paths
      const planets = [
        { orbitR: 25, ry: 0.36, tilt: -0.41, speed: 0.68, phase: 0.4, r: 3.4, c0: '#d8ecff', c1: '#3b6c9e' },
        { orbitR: 39, ry: 0.34, tilt: -0.41, speed: 0.42, phase: 2.3, r: 4.4, c0: '#ffe6b8', c1: '#9c6228' },
        { orbitR: 51, ry: 0.32, tilt: 0.38, speed: 0.27, phase: 4.5, r: 3.8, c0: '#d6e4f2', c1: '#53457c' },
      ];
      for (const p of planets) {
        const a = t * p.speed + p.phase;
        const lx = Math.cos(a) * p.orbitR;
        const ly = Math.sin(a) * p.orbitR * p.ry;
        const cosT = Math.cos(p.tilt);
        const sinT = Math.sin(p.tilt);
        const px = cx + lx * cosT - ly * sinT;
        const py = cy + lx * sinT + ly * cosT;

        const pg = ctx.createRadialGradient(px - 1.2, py - 1.2, 0.5, px, py, p.r);
        pg.addColorStop(0, p.c0);
        pg.addColorStop(1, p.c1);
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 238, 192, 0.55)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
    },
    [],
  );

  return (
    <CathodeMonitorShell
      calmLights={calmLights}
      label={label}
      caption={caption}
      calmCaption={calmCaption}
      lang={lang}
      width={320}
      height={188}
      accentColor="#79b8e6"
      channelCode="CH-07 · ORBIT"
      smpteIntervalSec={24}
      renderScene={renderScene}
    />
  );
};

/**
 * Brain Chamber Detour Cathode Monitor:
 * Engraved brass mariner's astrolabe rete and dual-vane sighting alidade
 * rotating smoothly over a deep star-chart nebula.
 */
export const AstrolabeHandsCathodeScreen: React.FC<CathodeMonitorProps> = ({
  calmLights,
  label,
  caption,
  calmCaption,
  lang,
}) => {
  const renderScene = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, tSec: number, isStatic: boolean) => {
      const t = isStatic ? 1.8 : tSec;

      // 1. Deep star-chart nebula backdrop
      drawStarChartNebula(ctx, w, h, t, isStatic);

      const cx = w * 0.5;
      const cy = h * 0.51;
      const outerR = 62;

      // 2. Suspension brass throne & thumb-ring at top of astrolabe
      ctx.save();
      ctx.strokeStyle = '#d4a64e';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy - outerR - 9, 7, 0, Math.PI * 2);
      ctx.stroke();

      // Engraved outer brass mater limb
      const materGrad = ctx.createRadialGradient(cx - 18, cy - 18, 12, cx, cy, outerR);
      materGrad.addColorStop(0, 'rgba(34, 48, 72, 0.55)');
      materGrad.addColorStop(0.76, 'rgba(14, 20, 34, 0.78)');
      materGrad.addColorStop(1, 'rgba(8, 11, 20, 0.92)');
      ctx.fillStyle = materGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#d9ab50';
      ctx.lineWidth = 4.2;
      ctx.stroke();

      // Degree calibration ticks around limb
      for (let i = 0; i < 48; i += 1) {
        const a = (i * Math.PI * 2) / 48;
        const inner = i % 4 === 0 ? outerR - 7.5 : outerR - 4.2;
        ctx.strokeStyle = i % 4 === 0 ? 'rgba(255, 228, 158, 0.85)' : 'rgba(196, 168, 110, 0.45)';
        ctx.lineWidth = i % 4 === 0 ? 1.1 : 0.65;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * (outerR - 1.5), cy + Math.sin(a) * (outerR - 1.5));
        ctx.stroke();
      }

      // Stereographic almucantar coordinate arcs inside tympan plate
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, outerR - 8, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = 'rgba(136, 188, 232, 0.28)';
      ctx.lineWidth = 0.85;
      for (const r of [18, 32, 46]) {
        ctx.beginPath();
        ctx.arc(cx, cy - 14, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - outerR, cy);
      ctx.lineTo(cx + outerR, cy);
      ctx.moveTo(cx, cy - outerR);
      ctx.lineTo(cx, cy + outerR);
      ctx.stroke();
      ctx.restore();

      // 3. Slowly rotating pierced brass Rete (eccentric ecliptic ring + star pointers)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.24);
      ctx.strokeStyle = '#e7be68';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, -10, 34, 0, Math.PI * 2);
      ctx.stroke();

      // Curved brass flame star-pointers
      for (let p = 0; p < 6; p += 1) {
        const pa = (p * Math.PI * 2) / 6 + 0.35;
        ctx.save();
        ctx.rotate(pa);
        ctx.fillStyle = '#f2cf7e';
        ctx.beginPath();
        ctx.moveTo(22, -2.2);
        ctx.quadraticCurveTo(34, -4, 42, 0);
        ctx.quadraticCurveTo(34, 3, 22, 2.2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // 4. Counter-rotating precision brass Sighting Alidade rule
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 0.36 + 0.55);
      const ruleGrad = ctx.createLinearGradient(-outerR + 8, 0, outerR - 8, 0);
      ruleGrad.addColorStop(0, '#f5d98c');
      ruleGrad.addColorStop(0.5, '#b68432');
      ruleGrad.addColorStop(1, '#f5d98c');
      ctx.fillStyle = ruleGrad;
      ctx.beginPath();
      ctx.moveTo(-outerR + 7, 0);
      ctx.lineTo(-10, -3.5);
      ctx.lineTo(10, -3.5);
      ctx.lineTo(outerR - 7, 0);
      ctx.lineTo(10, 3.5);
      ctx.lineTo(-10, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#24180a';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Central horse-pin boss
      ctx.beginPath();
      ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = '#fae19c';
      ctx.fill();
      ctx.strokeStyle = '#2d1e0c';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    },
    [],
  );

  return (
    <CathodeMonitorShell
      calmLights={calmLights}
      label={label}
      caption={caption}
      calmCaption={calmCaption}
      lang={lang}
      width={300}
      height={176}
      accentColor="#8ec2e8"
      channelCode="CH-08 · ASTRO"
      smpteIntervalSec={18}
      renderScene={renderScene}
    />
  );
};
