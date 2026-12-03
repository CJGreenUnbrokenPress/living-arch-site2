/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useCallback } from 'react';
import { CathodeMonitorShell, type CathodeMonitorProps } from './CathodeMonitorShell';

/**
 * Draw a shaded machined bronze gear with beveled teeth, metallic radial depth,
 * structural cutouts, and brass rivets.
 */
function drawBronzeGear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  teeth: number,
  angle: number,
  spokes: number,
  tint: 'bright' | 'mid' | 'dark' = 'mid',
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  // Drop shadow for multi-depth chiaroscuro separation
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 3;

  // Gear tooth silhouette
  ctx.beginPath();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;
    if (i === 0) {
      ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    } else {
      ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    }
    ctx.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    ctx.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
  }
  ctx.closePath();

  const grad = ctx.createRadialGradient(
    -outerR * 0.28,
    -outerR * 0.3,
    outerR * 0.1,
    0,
    0,
    outerR * 1.05,
  );
  if (tint === 'bright') {
    grad.addColorStop(0, '#f0d28b');
    grad.addColorStop(0.45, '#b6863c');
    grad.addColorStop(0.82, '#5c3f1a');
    grad.addColorStop(1, '#2d1e0c');
  } else if (tint === 'dark') {
    grad.addColorStop(0, '#8d6832');
    grad.addColorStop(0.5, '#4b3518');
    grad.addColorStop(1, '#1c1308');
  } else {
    grad.addColorStop(0, '#d8b062');
    grad.addColorStop(0.48, '#875f28');
    grad.addColorStop(0.85, '#3e2a11');
    grad.addColorStop(1, '#1f1508');
  }

  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(246, 217, 146, 0.45)';
  ctx.stroke();

  // Recessed dark web channel between rim and hub
  const webOuter = innerR * 0.78;
  const hubR = innerR * 0.33;
  ctx.beginPath();
  ctx.arc(0, 0, webOuter, 0, Math.PI * 2);
  ctx.fillStyle = '#181109';
  ctx.fill();
  ctx.strokeStyle = 'rgba(220, 179, 98, 0.35)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Cast bronze spokes
  for (let s = 0; s < spokes; s += 1) {
    const sa = (s * Math.PI * 2) / spokes;
    ctx.save();
    ctx.rotate(sa);
    ctx.fillStyle = tint === 'dark' ? '#5e431e' : '#9c7233';
    ctx.fillRect(hubR - 1, -2.4, webOuter - hubR + 2, 4.8);
    ctx.fillStyle = 'rgba(255, 232, 172, 0.35)';
    ctx.fillRect(hubR, -2.4, webOuter - hubR, 1.1);
    ctx.restore();
  }

  // Turned central hub & rivets
  const hubGrad = ctx.createRadialGradient(-hubR * 0.25, -hubR * 0.25, 1, 0, 0, hubR);
  hubGrad.addColorStop(0, '#f4d996');
  hubGrad.addColorStop(0.55, '#8f6629');
  hubGrad.addColorStop(1, '#2c1e0c');
  ctx.beginPath();
  ctx.arc(0, 0, hubR, 0, Math.PI * 2);
  ctx.fillStyle = hubGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 234, 176, 0.55)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Keyway axle bore
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2.2, hubR * 0.36), 0, Math.PI * 2);
  ctx.fillStyle = '#0c0905';
  ctx.fill();

  ctx.restore();
}

/**
 * Draw glowing Kintsugi gold seam threading across dark subterranean stone.
 */
function drawKintsugiSeam(
  ctx: CanvasRenderingContext2D,
  points: Array<[number, number]>,
  glowStrength: number,
): void {
  if (points.length < 2) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) {
    ctx.lineTo(points[i][0], points[i][1]);
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Warm molten gold aura
  ctx.strokeStyle = `rgba(232, 166, 54, ${0.26 + glowStrength * 0.24})`;
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // Core gold lacquer inlay
  ctx.strokeStyle = `rgba(252, 224, 138, ${0.65 + glowStrength * 0.3})`;
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.restore();
}

/**
 * Monumental 1927 subterranean stone archway & interlocking shaded bronze planetary gears
 * with rising volumetric steam and glowing Kintsugi seams.
 */
export const MetropolisMonitor: React.FC<CathodeMonitorProps> = ({
  calmLights,
  label,
  caption,
  calmCaption,
  lang,
}) => {
  const renderScene = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, tSec: number, isStatic: boolean) => {
      const t = isStatic ? 3.2 : tSec;
      const kintsugiPulse = isStatic ? 0.65 : 0.55 + 0.45 * Math.sin(t * 1.45); // ~0.23 Hz

      // 1. Subterranean vault depth gradient (deep basalt to distant furnace amber)
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.58, 12, w * 0.5, h * 0.52, w * 0.72);
      bg.addColorStop(0, '#3a2a16');
      bg.addColorStop(0.38, '#1b150e');
      bg.addColorStop(0.75, '#0e0c09');
      bg.addColorStop(1, '#060504');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle rising furnace underglow at floor grate
      const underGlow = ctx.createRadialGradient(w * 0.5, h + 14, 6, w * 0.5, h, w * 0.48);
      underGlow.addColorStop(0, `rgba(235, 152, 48, ${0.32 + kintsugiPulse * 0.14})`);
      underGlow.addColorStop(0.55, 'rgba(130, 74, 22, 0.14)');
      underGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = underGlow;
      ctx.fillRect(0, 0, w, h);

      // 2. Distant receding stone arch vaults (multi-depth perspective)
      const archCenterX = w * 0.5;
      const archCenterY = h * 0.56;
      const depthLayers = [
        { rx: 60, ry: 68, fill: '#120f0b', stroke: 'rgba(196, 154, 82, 0.16)' },
        { rx: 86, ry: 90, fill: '#18140f', stroke: 'rgba(208, 165, 92, 0.22)' },
      ];
      for (const layer of depthLayers) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(archCenterX, archCenterY, layer.rx, Math.PI, 0, false);
        ctx.lineTo(archCenterX + layer.rx, h);
        ctx.lineTo(archCenterX - layer.rx, h);
        ctx.closePath();
        ctx.strokeStyle = layer.stroke;
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.restore();
      }

      // 3. Interlocking shaded bronze planetary gear train inside the subterranean vault
      const gearCx = w * 0.5;
      const gearCy = h * 0.54;
      const sunAngle = t * 0.32;
      const carrierAngle = t * 0.13;
      const planetOrbitR = 39;

      // Outer stationary bronze ring gear casing
      ctx.save();
      ctx.beginPath();
      ctx.arc(gearCx, gearCy, 62, 0, Math.PI * 2);
      ctx.arc(gearCx, gearCy, 51, 0, Math.PI * 2, true);
      const ringGrad = ctx.createLinearGradient(gearCx - 62, gearCy - 62, gearCx + 62, gearCy + 62);
      ringGrad.addColorStop(0, '#6e4f23');
      ringGrad.addColorStop(0.45, '#3b2912');
      ringGrad.addColorStop(0.85, '#1d1409');
      ringGrad.addColorStop(1, '#7a5928');
      ctx.fillStyle = ringGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(232, 191, 108, 0.38)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Internal ring teeth hints
      for (let i = 0; i < 32; i += 1) {
        const a = (i * Math.PI * 2) / 32;
        ctx.save();
        ctx.translate(gearCx + Math.cos(a) * 51, gearCy + Math.sin(a) * 51);
        ctx.rotate(a);
        ctx.fillStyle = '#573d1b';
        ctx.fillRect(-3.5, -1.6, 3.8, 3.2);
        ctx.restore();
      }
      ctx.restore();

      // Secondary upper-left & lower-right meshing auxiliary bronze gears
      drawBronzeGear(ctx, w * 0.25, h * 0.36, 26, 21.5, 14, -t * 0.26, 5, 'dark');
      drawBronzeGear(ctx, w * 0.77, h * 0.67, 29, 24, 16, -t * 0.22 + 0.3, 6, 'dark');

      // Wrought-bronze planetary carrier triangle linking the 3 satellite planet gears
      ctx.save();
      ctx.translate(gearCx, gearCy);
      ctx.rotate(carrierAngle);
      ctx.strokeStyle = 'rgba(180, 134, 62, 0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let p = 0; p < 3; p += 1) {
        const pa = (p * Math.PI * 2) / 3;
        const px = Math.cos(pa) * planetOrbitR;
        const py = Math.sin(pa) * planetOrbitR;
        ctx.moveTo(0, 0);
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Central bronze sun gear
      drawBronzeGear(ctx, gearCx, gearCy, 23, 18.5, 12, sunAngle, 4, 'bright');

      // Three interlocking planetary gears orbiting the sun gear
      for (let p = 0; p < 3; p += 1) {
        const orbitA = carrierAngle + (p * Math.PI * 2) / 3;
        const px = gearCx + Math.cos(orbitA) * planetOrbitR;
        const py = gearCy + Math.sin(orbitA) * planetOrbitR;
        drawBronzeGear(ctx, px, py, 16.5, 13, 10, -sunAngle * 1.35 + p * 0.6, 4, 'mid');
      }

      // 4. Rising volumetric steam plumes from subterranean brass vents
      const steamVents = [
        { baseX: w * 0.28, phase: 0.0, scale: 1.0 },
        { baseX: w * 0.5, phase: 0.37, scale: 1.15 },
        { baseX: w * 0.72, phase: 0.69, scale: 0.95 },
      ];
      for (const vent of steamVents) {
        for (let k = 0; k < 5; k += 1) {
          const cycle = (t * 0.14 + vent.phase + k * 0.2) % 1;
          const sx = vent.baseX + Math.sin(cycle * Math.PI * 2 + k) * (10 + cycle * 14);
          const sy = h * 0.98 - cycle * (h * 0.86);
          const radius = (11 + cycle * 26) * vent.scale;
          const puffAlpha = Math.sin(cycle * Math.PI) * 0.22;

          const puffGrad = ctx.createRadialGradient(sx, sy, 2, sx, sy, radius);
          puffGrad.addColorStop(0, `rgba(246, 229, 194, ${puffAlpha})`);
          puffGrad.addColorStop(0.55, `rgba(188, 166, 132, ${puffAlpha * 0.52})`);
          puffGrad.addColorStop(1, 'rgba(120, 104, 82, 0)');
          ctx.fillStyle = puffGrad;
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Monumental foreground 1927 subterranean stone archway frame with carved voussoirs
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      // Cut out monumental rounded-gothic subterranean arch opening
      const openRx = w * 0.37;
      const openBaseY = h * 0.62;
      ctx.moveTo(archCenterX - openRx, h);
      ctx.lineTo(archCenterX - openRx, openBaseY);
      ctx.bezierCurveTo(
        archCenterX - openRx,
        h * 0.14,
        archCenterX - openRx * 0.42,
        h * 0.09,
        archCenterX,
        h * 0.075,
      );
      ctx.bezierCurveTo(
        archCenterX + openRx * 0.42,
        h * 0.09,
        archCenterX + openRx,
        h * 0.14,
        archCenterX + openRx,
        openBaseY,
      );
      ctx.lineTo(archCenterX + openRx, h);
      ctx.closePath();

      const stoneGrad = ctx.createLinearGradient(0, 0, w, h);
      stoneGrad.addColorStop(0, '#2a241d');
      stoneGrad.addColorStop(0.32, '#181410');
      stoneGrad.addColorStop(0.68, '#13100d');
      stoneGrad.addColorStop(1, '#251e17');
      ctx.fillStyle = stoneGrad;
      ctx.fill('evenodd');

      // Chiseled warm-lit inner arch bevel rim
      ctx.beginPath();
      ctx.moveTo(archCenterX - openRx, h);
      ctx.lineTo(archCenterX - openRx, openBaseY);
      ctx.bezierCurveTo(
        archCenterX - openRx,
        h * 0.14,
        archCenterX - openRx * 0.42,
        h * 0.09,
        archCenterX,
        h * 0.075,
      );
      ctx.bezierCurveTo(
        archCenterX + openRx * 0.42,
        h * 0.09,
        archCenterX + openRx,
        h * 0.14,
        archCenterX + openRx,
        openBaseY,
      );
      ctx.lineTo(archCenterX + openRx, h);
      ctx.strokeStyle = 'rgba(232, 189, 110, 0.45)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Carved stone voussoir masonry block joints on left and right piers
      ctx.strokeStyle = 'rgba(8, 6, 4, 0.72)';
      ctx.lineWidth = 1.2;
      for (let row = 0; row < 6; row += 1) {
        const y = 26 + row * 28;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(archCenterX - openRx + 8, y);
        ctx.moveTo(archCenterX + openRx - 8, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Carved trapezoidal keystone at apex of foreground archway
      ctx.beginPath();
      ctx.moveTo(archCenterX - 13, 0);
      ctx.lineTo(archCenterX + 13, 0);
      ctx.lineTo(archCenterX + 8.5, 22);
      ctx.lineTo(archCenterX - 8.5, 22);
      ctx.closePath();
      const keyGrad = ctx.createLinearGradient(archCenterX - 12, 0, archCenterX + 12, 22);
      keyGrad.addColorStop(0, '#3a3024');
      keyGrad.addColorStop(0.5, '#251e16');
      keyGrad.addColorStop(1, '#14100c');
      ctx.fillStyle = keyGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(232, 192, 114, 0.52)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // 6. Glowing Kintsugi gold seams repairing the subterranean stone piers & keystone
      drawKintsugiSeam(
        ctx,
        [
          [8, 42],
          [22, 54],
          [34, 49],
          [46, 66],
          [38, 86],
        ],
        kintsugiPulse,
      );
      drawKintsugiSeam(
        ctx,
        [
          [w - 10, 34],
          [w - 28, 48],
          [w - 42, 62],
          [w - 31, 84],
          [w - 45, 108],
        ],
        kintsugiPulse * 0.9,
      );
      drawKintsugiSeam(
        ctx,
        [
          [archCenterX - 5, 2],
          [archCenterX + 1, 10],
          [archCenterX - 2, 21],
        ],
        kintsugiPulse,
      );

      // 7. Subterranean iron catwalk balustrade silhouette at lower edge
      ctx.fillStyle = '#0c0906';
      ctx.fillRect(0, h - 14, w, 14);
      ctx.strokeStyle = 'rgba(196, 152, 74, 0.36)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h - 14);
      ctx.lineTo(w, h - 14);
      ctx.stroke();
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
      accentColor="#d9aa4e"
      channelCode="CH-01 · 1927"
      smpteIntervalSec={20}
      renderScene={renderScene}
    />
  );
};
