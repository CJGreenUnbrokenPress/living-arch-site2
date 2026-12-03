/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useCallback } from 'react';
import { CathodeMonitorShell, type CathodeMonitorProps } from './CathodeMonitorShell';

/**
 * Draw a suspended heavy carved cathedral buttress ashlar stone block with
 * wrought-iron sling bands and forged chains.
 */
function drawButtressStoneWeight(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  stoneW: number,
  stoneH: number,
  warmRimAlpha: number,
): void {
  ctx.save();
  // Heavy iron hoist chain rising to upper foundry gantry
  ctx.strokeStyle = '#3d332a';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([4, 2.5]);
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, topY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Forged iron lifting shackle
  ctx.strokeStyle = '#8b6e49';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, topY + 2, 5.5, Math.PI, 0, false);
  ctx.stroke();

  // Carved cathedral buttress ashlar stone block
  const x = cx - stoneW / 2;
  const y = topY + 4;
  const stoneGrad = ctx.createLinearGradient(x, y, x + stoneW, y + stoneH);
  stoneGrad.addColorStop(0, '#3e352d');
  stoneGrad.addColorStop(0.55, '#221c17');
  stoneGrad.addColorStop(1, '#0e0b09');
  ctx.fillStyle = stoneGrad;
  ctx.fillRect(x, y, stoneW, stoneH);

  // Chiseled beveled masonry edge & warm molten rim reflection
  ctx.strokeStyle = `rgba(255, 166, 78, ${warmRimAlpha})`;
  ctx.lineWidth = 1.25;
  ctx.strokeRect(x + 0.5, y + 0.5, stoneW - 1, stoneH - 1);

  // Horizontal wrought-iron binding straps with rivets
  ctx.fillStyle = '#14100d';
  ctx.fillRect(x - 1, y + stoneH * 0.28, stoneW + 2, 4);
  ctx.fillRect(x - 1, y + stoneH * 0.72, stoneW + 2, 4);
  ctx.fillStyle = 'rgba(240, 184, 112, 0.45)';
  ctx.fillRect(x, y + stoneH * 0.28, stoneW, 0.9);
  ctx.fillRect(x, y + stoneH * 0.72, stoneW, 0.9);
  ctx.restore();
}

/**
 * Hand Chamber III Cathode Monitor:
 * High-contrast chiaroscuro blacksmith's anvil, glowing molten iron pour, and
 * heavy counterweighted cathedral buttress stones.
 */
export const FoundryFlywheelCathodeScreen: React.FC<CathodeMonitorProps> = ({
  calmLights,
  label,
  caption,
  calmCaption,
  lang,
}) => {
  const renderScene = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, tSec: number, isStatic: boolean) => {
      const t = isStatic ? 2.8 : tSec;
      const furnacePulse = isStatic ? 0.65 : 0.62 + 0.38 * Math.sin(t * 1.9); // ~0.30 Hz
      const hoistLift = isStatic ? 0 : Math.sin(t * 0.95) * 9; // ~0.15 Hz heavy counterweight sway

      // 1. High-contrast obsidian foundry vault backdrop
      const bg = ctx.createRadialGradient(w * 0.42, h * 0.62, 10, w * 0.48, h * 0.5, w * 0.75);
      bg.addColorStop(0, '#441f0c');
      bg.addColorStop(0.36, '#1f120b');
      bg.addColorStop(0.75, '#0e0b09');
      bg.addColorStop(1, '#060504');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Vaulted cathedral foundry masonry ribs in deep background
      ctx.strokeStyle = 'rgba(130, 88, 52, 0.18)';
      ctx.lineWidth = 4;
      for (const bx of [w * 0.2, w * 0.54, w * 0.86]) {
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx, h);
        ctx.stroke();
      }

      // 2. Heavy counterweighted cathedral buttress stones suspended on iron chains
      drawButtressStoneWeight(ctx, w * 0.84, 24 + hoistLift, 38, 44, 0.34 + furnacePulse * 0.2);
      drawButtressStoneWeight(ctx, w * 0.68, 42 - hoistLift * 0.75, 28, 34, 0.28 + furnacePulse * 0.16);

      // Overhead foundry iron pulley beam
      ctx.fillStyle = '#15100c';
      ctx.fillRect(0, 0, w, 12);
      ctx.strokeStyle = 'rgba(232, 160, 82, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(w, 12);
      ctx.stroke();

      // 3. Tilted cast-iron foundry crucible pouring glowing molten iron
      const pourX = w * 0.36;
      const crucibleY = h * 0.33;
      const moldY = h * 0.83;

      // Intense molten iron radial radiance
      const pourGlow = ctx.createRadialGradient(pourX, h * 0.68, 4, pourX, h * 0.66, 118);
      pourGlow.addColorStop(0, `rgba(255, 232, 162, ${0.52 + furnacePulse * 0.18})`);
      pourGlow.addColorStop(0.28, `rgba(248, 128, 30, ${0.34 + furnacePulse * 0.12})`);
      pourGlow.addColorStop(0.65, `rgba(148, 36, 10, ${0.14 + furnacePulse * 0.06})`);
      pourGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pourGlow;
      ctx.fillRect(0, 0, w, h);

      // Tilted graphite-iron crucible body (left upper bay)
      ctx.save();
      ctx.translate(w * 0.24, crucibleY);
      ctx.rotate(0.46 + (isStatic ? 0 : Math.sin(t * 0.9) * 0.035));

      const crucGrad = ctx.createLinearGradient(-22, -20, 24, 22);
      crucGrad.addColorStop(0, '#3d3026');
      crucGrad.addColorStop(0.55, '#19130f');
      crucGrad.addColorStop(1, '#0b0806');
      ctx.fillStyle = crucGrad;
      ctx.beginPath();
      ctx.moveTo(-22, -18);
      ctx.lineTo(24, -18);
      ctx.lineTo(18, 22);
      ctx.lineTo(-16, 22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 178, 92, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Glowing molten iron surface inside crucible lip
      ctx.fillStyle = '#ffe58f';
      ctx.beginPath();
      ctx.ellipse(3, -17, 19, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Luminous molten iron stream cascading into keystone sand-cast mold
      ctx.save();
      const streamGrad = ctx.createLinearGradient(pourX, crucibleY + 2, pourX, moldY);
      streamGrad.addColorStop(0, '#fff9d6');
      streamGrad.addColorStop(0.45, '#ffbe42');
      streamGrad.addColorStop(0.85, '#f26b1a');
      streamGrad.addColorStop(1, '#ffe89c');

      // Outer radiant heat sheath
      ctx.strokeStyle = `rgba(255, 128, 28, ${0.46 + furnacePulse * 0.16})`;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pourX - 2, crucibleY + 2);
      ctx.quadraticCurveTo(pourX + 5, h * 0.56, pourX + 2, moldY);
      ctx.stroke();

      // White-hot molten core ribbon
      ctx.strokeStyle = streamGrad;
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(pourX - 2, crucibleY + 2);
      ctx.quadraticCurveTo(pourX + 5, h * 0.56, pourX + 2, moldY);
      ctx.stroke();

      // Molten splash pool inside heavy cast-iron foundry mold box
      ctx.fillStyle = '#18120e';
      ctx.fillRect(pourX - 38, moldY - 2, 78, 22);
      ctx.strokeStyle = 'rgba(255, 172, 74, 0.52)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pourX - 38, moldY - 2, 78, 22);

      const poolGrad = ctx.createRadialGradient(pourX + 2, moldY, 2, pourX + 2, moldY, 32);
      poolGrad.addColorStop(0, '#fffce0');
      poolGrad.addColorStop(0.35, '#ffaa2b');
      poolGrad.addColorStop(0.8, '#b8320a');
      poolGrad.addColorStop(1, 'rgba(24, 18, 14, 0)');
      ctx.fillStyle = poolGrad;
      ctx.beginPath();
      ctx.ellipse(pourX + 2, moldY, 32, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4. Chiaroscuro Forged-Steel Blacksmith's Anvil (right foreground hero)
      ctx.save();
      const ax = w * 0.72;
      const ay = h * 0.72;

      // Massive oak & iron-banded anvil stump base
      ctx.fillStyle = '#110d0a';
      ctx.fillRect(ax - 24, ay + 18, 48, h - (ay + 18));
      ctx.strokeStyle = 'rgba(255, 152, 64, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ax - 24, ay + 18);
      ctx.lineTo(ax - 24, h);
      ctx.stroke();

      // Forged anvil silhouette with tapered bick/horn pointing toward molten glow
      const anvilGrad = ctx.createLinearGradient(ax - 52, ay - 12, ax + 34, ay + 20);
      anvilGrad.addColorStop(0, '#6b4728'); // Warm molten rim-light on horn
      anvilGrad.addColorStop(0.26, '#2b221c');
      anvilGrad.addColorStop(0.65, '#15110e');
      anvilGrad.addColorStop(1, '#0b0908');
      ctx.fillStyle = anvilGrad;

      ctx.beginPath();
      // Tapered conical horn (left)
      ctx.moveTo(ax - 50, ay - 4);
      ctx.quadraticCurveTo(ax - 34, ay - 10, ax - 18, ay - 10);
      // Flat machined steel face & heel (top right)
      ctx.lineTo(ax + 34, ay - 10);
      ctx.lineTo(ax + 34, ay - 2);
      ctx.lineTo(ax + 18, ay + 2);
      // Curved waist down to flared foot
      ctx.quadraticCurveTo(ax + 14, ay + 12, ax + 24, ay + 18);
      ctx.lineTo(ax - 24, ay + 18);
      ctx.quadraticCurveTo(ax - 15, ay + 11, ax - 18, ay + 3);
      ctx.quadraticCurveTo(ax - 30, ay + 3, ax - 50, ay - 4);
      ctx.closePath();
      ctx.fill();

      // Crisp molten orange rim-light highlighting the anvil horn & top steel face
      ctx.strokeStyle = `rgba(255, 198, 114, ${0.58 + furnacePulse * 0.24})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ax - 50, ay - 4);
      ctx.quadraticCurveTo(ax - 34, ay - 10, ax - 18, ay - 10);
      ctx.lineTo(ax + 33, ay - 10);
      ctx.stroke();

      // Resting forged blacksmith hammer head & ash handle across the anvil face
      ctx.fillStyle = '#251d17';
      ctx.fillRect(ax - 2, ay - 19, 17, 9);
      ctx.strokeStyle = 'rgba(255, 190, 108, 0.5)';
      ctx.lineWidth = 0.9;
      ctx.strokeRect(ax - 2, ay - 19, 17, 9);
      ctx.strokeStyle = '#6c492a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ax + 6, ay - 15);
      ctx.lineTo(ax + 32, ay - 25);
      ctx.stroke();
      ctx.restore();

      // 5. Calmly rising warm forge embers drifting upward (<0.4 Hz, zero strobe)
      for (let e = 0; e < 14; e += 1) {
        const cycle = (t * 0.22 + e * 0.071) % 1;
        const ex = pourX - 18 + ((e * 19.3) % 68) + Math.sin(cycle * Math.PI * 2 + e) * 8;
        const ey = moldY - cycle * (h * 0.72);
        const eAlpha = Math.sin(cycle * Math.PI) * 0.78;
        ctx.fillStyle = e % 2 === 0 ? `rgba(255, 224, 134, ${eAlpha})` : `rgba(255, 134, 44, ${eAlpha})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 1.1 + (e % 3) * 0.45, 0, Math.PI * 2);
        ctx.fill();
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
      accentColor="#eb8634"
      channelCode="CH-05 · ANVIL"
      smpteIntervalSec={23}
      renderScene={renderScene}
    />
  );
};

/**
 * Hand Chamber Detour Cathode Monitor:
 * Chiaroscuro cathedral buttress counterweights, shaded bronze winch gears, and
 * heavy foundry escapement pendulum illuminated by warm forge glow.
 */
export const PendulumGearsCathodeScreen: React.FC<CathodeMonitorProps> = ({
  calmLights,
  label,
  caption,
  calmCaption,
  lang,
}) => {
  const renderScene = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, tSec: number, isStatic: boolean) => {
      const t = isStatic ? 2.1 : tSec;
      const swing = isStatic ? 0.16 : Math.sin(t * 1.45) * 0.24; // ~0.23 Hz smooth pendulum
      const glowPulse = isStatic ? 0.65 : 0.6 + 0.4 * Math.sin(t * 1.6);

      // 1. Deep foundry counterweight shaft backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0c0a08');
      bg.addColorStop(0.65, '#19120c');
      bg.addColorStop(1, '#31190c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Warm forge underglow rising from foundry floor below
      const forgeGlow = ctx.createRadialGradient(w * 0.5, h + 12, 8, w * 0.5, h, 140);
      forgeGlow.addColorStop(0, `rgba(255, 144, 42, ${0.42 + glowPulse * 0.16})`);
      forgeGlow.addColorStop(0.55, 'rgba(138, 48, 12, 0.16)');
      forgeGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = forgeGlow;
      ctx.fillRect(0, 0, w, h);

      // 2. Counter-balanced cathedral buttress stone weights flanking the pendulum
      const leftLift = isStatic ? 0 : Math.sin(t * 0.85) * 11;
      drawButtressStoneWeight(ctx, w * 0.18, 42 + leftLift, 36, 46, 0.34 + glowPulse * 0.16);
      drawButtressStoneWeight(ctx, w * 0.82, 54 - leftLift, 36, 46, 0.34 + glowPulse * 0.16);

      // 3. Interlocking shaded bronze hoist escapement wheel at upper center
      const gx = w * 0.5;
      const gy = h * 0.34;
      const outerR = 36;
      const innerR = 30;
      const teeth = 18;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(t * 0.28);
      ctx.beginPath();
      const step = (Math.PI * 2) / teeth;
      for (let i = 0; i < teeth; i += 1) {
        const a0 = i * step;
        const a1 = a0 + step * 0.3;
        const a2 = a0 + step * 0.65;
        if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
        ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      }
      ctx.closePath();
      const wheelGrad = ctx.createRadialGradient(-8, -8, 4, 0, 0, outerR);
      wheelGrad.addColorStop(0, '#e8bf6a');
      wheelGrad.addColorStop(0.55, '#855b23');
      wheelGrad.addColorStop(1, '#2a1b0a');
      ctx.fillStyle = wheelGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 214, 134, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fillStyle = '#140f0a';
      ctx.fill();
      for (let s = 0; s < 5; s += 1) {
        const sa = (s * Math.PI * 2) / 5;
        ctx.strokeStyle = '#9e7030';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(sa) * 22, Math.sin(sa) * 22);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Swinging forged-brass foundry pendulum bob
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(swing);
      ctx.strokeStyle = '#c89948';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 84);
      ctx.stroke();

      const bobGrad = ctx.createRadialGradient(-4, 80, 2, 0, 84, 16);
      bobGrad.addColorStop(0, '#ffe39a');
      bobGrad.addColorStop(0.5, '#b67d2e');
      bobGrad.addColorStop(1, '#36210a');
      ctx.fillStyle = bobGrad;
      ctx.beginPath();
      ctx.arc(0, 84, 14.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 224, 146, 0.65)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Central pivot cap
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f0ca78';
      ctx.fill();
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
      accentColor="#df8f3c"
      channelCode="CH-06 · FORGE"
      smpteIntervalSec={21}
      renderScene={renderScene}
    />
  );
};
