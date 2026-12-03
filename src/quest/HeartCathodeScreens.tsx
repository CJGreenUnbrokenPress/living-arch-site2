/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useCallback } from 'react';
import { CathodeMonitorShell, type CathodeMonitorProps } from './CathodeMonitorShell';

/**
 * Draw deterministic diagonal falling rain streaks illuminated warmly near the
 * bridge lantern and cooling to silver-slate in the outer night.
 */
function drawRainStreaks(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  lanternX: number,
  lanternY: number,
): void {
  ctx.save();
  const dropCount = 46;
  for (let i = 0; i < dropCount; i += 1) {
    const seed = (i * 97.31) % 1;
    const speed = 42 + (i % 5) * 9;
    const xBase = ((i * 29.7 + seed * 37) % (w + 40)) - 20;
    const y = ((t * speed + i * 31.4) % (h + 24)) - 18;
    const x = xBase - (y / h) * 14;
    const len = 7 + (i % 4) * 3.5;

    const dx = x - lanternX;
    const dy = y - lanternY;
    const dist = Math.hypot(dx, dy);
    const warmth = Math.max(0, 1 - dist / 115);

    ctx.strokeStyle =
      warmth > 0.25
        ? `rgba(255, 214, 152, ${0.14 + warmth * 0.34})`
        : `rgba(176, 194, 214, ${0.1 + (i % 3) * 0.045})`;
    ctx.lineWidth = warmth > 0.4 ? 1.05 : 0.75;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2.6, y + len);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Heart Chamber III Cathode Monitor:
 * Dramatic chiaroscuro lantern-lit stone bridge in falling rain with shaded
 * archway reflections and warm hearth-ember glow.
 */
export const GothicArchCathodeScreen: React.FC<CathodeMonitorProps> = ({
  calmLights,
  label,
  caption,
  calmCaption,
  lang,
}) => {
  const renderScene = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, tSec: number, isStatic: boolean) => {
      const t = isStatic ? 2.4 : tSec;
      const swing = isStatic ? 0.08 : Math.sin(t * 1.35) * 0.14; // ~0.21 Hz smooth sway
      const emberPulse = isStatic ? 0.65 : 0.62 + 0.38 * Math.sin(t * 1.85); // ~0.29 Hz

      const waterY = h * 0.66;

      // 1. Stormy chiaroscuro night sky over distant misty ravine
      const skyGrad = ctx.createLinearGradient(0, 0, 0, waterY);
      skyGrad.addColorStop(0, '#07090f');
      skyGrad.addColorStop(0.42, '#111622');
      skyGrad.addColorStop(0.78, '#1e1918');
      skyGrad.addColorStop(1, '#261b14');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, waterY);

      // Soft veiled moonlight cloud bank high left
      const moonHaze = ctx.createRadialGradient(w * 0.2, h * 0.16, 4, w * 0.2, h * 0.16, 78);
      moonHaze.addColorStop(0, 'rgba(182, 200, 224, 0.22)');
      moonHaze.addColorStop(0.55, 'rgba(110, 128, 152, 0.08)');
      moonHaze.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = moonHaze;
      ctx.fillRect(0, 0, w, waterY);

      // Distant silhouetted gothic spires & cliff embankments
      ctx.fillStyle = '#0c0f16';
      ctx.beginPath();
      ctx.moveTo(0, waterY);
      ctx.lineTo(0, h * 0.34);
      ctx.lineTo(w * 0.11, h * 0.31);
      ctx.lineTo(w * 0.15, h * 0.18);
      ctx.lineTo(w * 0.19, h * 0.32);
      ctx.lineTo(w * 0.32, h * 0.44);
      ctx.lineTo(w * 0.72, h * 0.44);
      ctx.lineTo(w * 0.84, h * 0.27);
      ctx.lineTo(w * 0.9, h * 0.36);
      ctx.lineTo(w, h * 0.31);
      ctx.lineTo(w, waterY);
      ctx.closePath();
      ctx.fill();

      // 2. Dark rain-swept river below the bridge
      const riverGrad = ctx.createLinearGradient(0, waterY, 0, h);
      riverGrad.addColorStop(0, '#121012');
      riverGrad.addColorStop(0.45, '#0b0c12');
      riverGrad.addColorStop(1, '#050508');
      ctx.fillStyle = riverGrad;
      ctx.fillRect(0, waterY, w, h - waterY);

      // Lantern anchor position (suspended over central bridge crown)
      const bracketX = w * 0.5;
      const bracketY = h * 0.19;
      const chainLen = 20;
      const lanternX = bracketX + Math.sin(swing) * chainLen;
      const lanternY = bracketY + Math.cos(swing) * chainLen;

      // Warm hearth-ember lantern atmospheric bloom illuminating stone & rain mist
      const lanternGlow = ctx.createRadialGradient(lanternX, lanternY + 4, 3, lanternX, lanternY + 4, 118);
      lanternGlow.addColorStop(0, `rgba(255, 224, 152, ${0.58 + emberPulse * 0.16})`);
      lanternGlow.addColorStop(0.24, `rgba(235, 134, 48, ${0.34 + emberPulse * 0.12})`);
      lanternGlow.addColorStop(0.58, `rgba(148, 62, 22, ${0.14 + emberPulse * 0.05})`);
      lanternGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lanternGlow;
      ctx.fillRect(0, 0, w, h);

      // 3. Shaded archway reflections & shimmering lantern ember trail in the dark river
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, waterY, w, h - waterY);
      ctx.clip();

      // Reflected dark stone bridge arches (inverted below waterline)
      ctx.fillStyle = 'rgba(7, 7, 10, 0.85)';
      ctx.fillRect(0, waterY, w, 24);
      const archCenters = [w * 0.2, w * 0.5, w * 0.8];
      const archRadii = [34, 46, 34];
      for (let i = 0; i < archCenters.length; i += 1) {
        const ax = archCenters[i];
        const ar = archRadii[i];
        ctx.beginPath();
        ctx.ellipse(ax, waterY + 2, ar * 0.82, ar * 0.52, 0, 0, Math.PI, false);
        ctx.fillStyle = i === 1 ? 'rgba(44, 29, 20, 0.6)' : 'rgba(20, 24, 34, 0.52)';
        ctx.fill();
        ctx.strokeStyle = i === 1 ? 'rgba(224, 152, 74, 0.28)' : 'rgba(130, 148, 174, 0.18)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // Shimmering horizontal hearth-ember lantern reflection ribbons in water
      for (let r = 0; r < 14; r += 1) {
        const ry = waterY + 4 + r * 4.4;
        const spread = 16 + r * 2.2;
        const drift = isStatic ? 0 : Math.sin(t * 2.1 + r * 0.9) * (3 + r * 0.35);
        const ribbonAlpha = Math.max(0.05, (0.48 - r * 0.03) * (0.75 + emberPulse * 0.25));
        ctx.fillStyle =
          r < 5
            ? `rgba(255, 208, 128, ${ribbonAlpha})`
            : `rgba(218, 114, 42, ${ribbonAlpha * 0.85})`;
        ctx.fillRect(lanternX - spread * 0.5 + drift, ry, spread, 1.8);
      }

      // Subtle concentric raindrop water ripples
      for (let k = 0; k < 4; k += 1) {
        const p = (t * 0.42 + k * 0.25) % 1;
        const rx = w * (0.2 + k * 0.21);
        const ry = waterY + 14 + (k % 2) * 18;
        ctx.strokeStyle = `rgba(228, 184, 122, ${(1 - p) * 0.26})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 4 + p * 16, 1.5 + p * 4.8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Monumental three-arch stone bridge spanning across the river
      ctx.save();
      ctx.beginPath();
      // Gently cambered bridge parapet crest
      ctx.moveTo(0, h * 0.46);
      ctx.quadraticCurveTo(w * 0.5, h * 0.36, w, h * 0.46);
      ctx.lineTo(w, waterY);

      // Cut out three arched stone spans from right to left along waterline
      // Right arch
      ctx.lineTo(w * 0.8 + 34, waterY);
      ctx.arc(w * 0.8, waterY, 34, 0, Math.PI, true);
      // Center grand arch
      ctx.lineTo(w * 0.5 + 46, waterY);
      ctx.arc(w * 0.5, waterY, 46, 0, Math.PI, true);
      // Left arch
      ctx.lineTo(w * 0.2 + 34, waterY);
      ctx.arc(w * 0.2, waterY, 34, 0, Math.PI, true);
      ctx.lineTo(0, waterY);
      ctx.closePath();

      const bridgeGrad = ctx.createLinearGradient(0, h * 0.36, 0, waterY);
      bridgeGrad.addColorStop(0, '#322922');
      bridgeGrad.addColorStop(0.45, '#1d1814');
      bridgeGrad.addColorStop(1, '#100d0b');
      ctx.fillStyle = bridgeGrad;
      ctx.fill();

      // Warm hearth-lit keystone & voussoir rim highlights around each bridge arch
      for (let i = 0; i < archCenters.length; i += 1) {
        const ax = archCenters[i];
        const ar = archRadii[i];
        ctx.beginPath();
        ctx.arc(ax, waterY, ar, Math.PI, 0, false);
        ctx.strokeStyle =
          i === 1
            ? `rgba(252, 198, 118, ${0.42 + emberPulse * 0.24})`
            : 'rgba(182, 152, 112, 0.26)';
        ctx.lineWidth = i === 1 ? 2.4 : 1.5;
        ctx.stroke();

        // Carved radial voussoir joints along arch rim
        ctx.strokeStyle = 'rgba(7, 5, 4, 0.72)';
        ctx.lineWidth = 1;
        for (let v = 1; v < 8; v += 1) {
          const a = Math.PI + (v * Math.PI) / 8;
          ctx.beginPath();
          ctx.moveTo(ax + Math.cos(a) * ar, waterY + Math.sin(a) * ar);
          ctx.lineTo(ax + Math.cos(a) * (ar + 7), waterY + Math.sin(a) * (ar + 7));
          ctx.stroke();
        }
      }

      // Wet parapet coping stones catching warm lantern sheen
      ctx.beginPath();
      ctx.moveTo(0, h * 0.46);
      ctx.quadraticCurveTo(w * 0.5, h * 0.36, w, h * 0.46);
      ctx.strokeStyle = `rgba(250, 206, 134, ${0.38 + emberPulse * 0.22})`;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // 5. Wrought-iron bridge lamppost & gently swinging hearth-ember lantern
      ctx.save();
      // Vertical iron post rising from central bridge crown
      ctx.strokeStyle = '#14100d';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(bracketX - 18, h * 0.415);
      ctx.lineTo(bracketX - 18, bracketY + 2);
      ctx.quadraticCurveTo(bracketX - 18, bracketY - 6, bracketX, bracketY);
      ctx.stroke();

      // Warm rim edge on iron lamp bracket
      ctx.strokeStyle = 'rgba(246, 194, 114, 0.42)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(bracketX - 16.5, h * 0.41);
      ctx.lineTo(bracketX - 16.5, bracketY + 2);
      ctx.quadraticCurveTo(bracketX - 16.5, bracketY - 4.5, bracketX, bracketY);
      ctx.stroke();

      // Swinging iron chain & hexagonal hearth-ember lantern housing
      ctx.strokeStyle = '#d4a65a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bracketX, bracketY);
      ctx.lineTo(lanternX, lanternY - 7);
      ctx.stroke();

      ctx.translate(lanternX, lanternY);
      ctx.rotate(swing * 0.75);

      // Lantern cap & finial
      ctx.fillStyle = '#1b140d';
      ctx.beginPath();
      ctx.moveTo(-8, -5);
      ctx.lineTo(0, -11);
      ctx.lineTo(8, -5);
      ctx.closePath();
      ctx.fill();

      // Glowing amber glass pane & hearth-ember core
      const glassGrad = ctx.createRadialGradient(0, 2, 1, 0, 2, 10);
      glassGrad.addColorStop(0, '#fff7d6');
      glassGrad.addColorStop(0.45, '#ffbe55');
      glassGrad.addColorStop(1, '#c95216');
      ctx.fillStyle = glassGrad;
      ctx.beginPath();
      ctx.moveTo(-6, -5);
      ctx.lineTo(6, -5);
      ctx.lineTo(4.5, 9);
      ctx.lineTo(-4.5, 9);
      ctx.closePath();
      ctx.fill();

      // Iron lantern mullions
      ctx.strokeStyle = '#20160d';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(0, 9);
      ctx.stroke();

      // Lantern base finial
      ctx.fillStyle = '#1b140d';
      ctx.fillRect(-5, 9, 10, 2.5);
      ctx.restore();

      // 6. Falling rain streaks catching the warm lantern glow
      drawRainStreaks(ctx, w, h, t, lanternX, lanternY);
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
      accentColor="#e59a4a"
      channelCode="CH-03 · HRT"
      smpteIntervalSec={22}
      renderScene={renderScene}
    />
  );
};

/**
 * Heart Chamber Detour Cathode Monitor:
 * Rain-swept stone bridge watch-arch & riveted brass guardroom clockwork dial
 * warmed by hearth-ember brazier reflections.
 */
export const ShutterClockCathodeScreen: React.FC<CathodeMonitorProps> = ({
  calmLights,
  label,
  caption,
  calmCaption,
  lang,
}) => {
  const renderScene = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, tSec: number, isStatic: boolean) => {
      const t = isStatic ? 3.5 : tSec;
      const emberPulse = isStatic ? 0.65 : 0.6 + 0.4 * Math.sin(t * 1.65); // ~0.26 Hz

      // 1. Stormy wet twilight sky visible outside the bridge watch-arch
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#090d16');
      bg.addColorStop(0.55, '#191a20');
      bg.addColorStop(1, '#120d0a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Warm hearth-ember underglow rising from lower brazier
      const hearthGlow = ctx.createRadialGradient(w * 0.5, h * 0.94, 8, w * 0.5, h * 0.82, 130);
      hearthGlow.addColorStop(0, `rgba(255, 168, 72, ${0.42 + emberPulse * 0.16})`);
      hearthGlow.addColorStop(0.45, `rgba(176, 74, 24, ${0.22 + emberPulse * 0.08})`);
      hearthGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = hearthGlow;
      ctx.fillRect(0, 0, w, h);

      // Distant rain-veiled stone bridge span outside the watch window
      ctx.fillStyle = '#0e1017';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.5, h * 0.62, w, h * 0.72);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Falling rain streaks beyond the stone arch
      drawRainStreaks(ctx, w, h, t, w * 0.5, h * 0.48);

      // 2. Riveted brass guardroom watch-clock suspended in the stone bridge arch
      const cx = w * 0.5;
      const cy = h * 0.48;
      const r = 56;

      // Outer shaded brass bezel
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
      ctx.shadowBlur = 14;
      const bezelGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      bezelGrad.addColorStop(0, '#e3be6f');
      bezelGrad.addColorStop(0.42, '#7d5924');
      bezelGrad.addColorStop(0.85, '#33220d');
      bezelGrad.addColorStop(1, '#c69a48');
      ctx.beginPath();
      ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
      ctx.fillStyle = bezelGrad;
      ctx.fill();
      ctx.restore();

      // Warm parchment-aged enamel dial face
      const dialGrad = ctx.createRadialGradient(cx - 12, cy - 12, 6, cx, cy, r);
      dialGrad.addColorStop(0, '#3a2d1f');
      dialGrad.addColorStop(0.68, '#1d1610');
      dialGrad.addColorStop(1, '#0e0a07');
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = dialGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(244, 208, 134, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Concentric chapter ring & 12 brass hour indices
      ctx.beginPath();
      ctx.arc(cx, cy, r - 9, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(218, 176, 102, 0.32)';
      ctx.lineWidth = 0.9;
      ctx.stroke();

      for (let i = 0; i < 60; i += 1) {
        const a = (i * Math.PI * 2) / 60 - Math.PI / 2;
        const major = i % 5 === 0;
        const rIn = major ? r - 11 : r - 5;
        const rOut = r - 2.5;
        ctx.strokeStyle = major ? 'rgba(250, 218, 146, 0.85)' : 'rgba(196, 162, 102, 0.35)';
        ctx.lineWidth = major ? 1.8 : 0.7;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
        ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
        ctx.stroke();
      }

      // Smooth wrought-brass watch hands (serene tempo <0.4 Hz)
      const minuteAngle = -Math.PI / 2 + t * 0.42;
      const hourAngle = -Math.PI / 2 + 1.15 + t * 0.06;

      // Hour hand
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(hourAngle);
      ctx.strokeStyle = '#f2cf84';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(27, 0);
      ctx.stroke();
      ctx.restore();

      // Minute hand
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(minuteAngle);
      ctx.strokeStyle = '#ffe5ad';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(41, 0);
      ctx.stroke();
      ctx.restore();

      // Central brass boss
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f2cc7c';
      ctx.fill();
      ctx.strokeStyle = '#24180b';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // 3. Foreground shadowed gothic stone bridge arch framing the watch post
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.moveTo(w * 0.12, h);
      ctx.lineTo(w * 0.12, h * 0.56);
      ctx.bezierCurveTo(w * 0.12, h * 0.1, w * 0.36, h * 0.04, w * 0.5, h * 0.03);
      ctx.bezierCurveTo(w * 0.64, h * 0.04, w * 0.88, h * 0.1, w * 0.88, h * 0.56);
      ctx.lineTo(w * 0.88, h);
      ctx.closePath();
      ctx.fillStyle = '#120f0c';
      ctx.fill('evenodd');

      // Warm hearth-lit arch inner stone bevel
      ctx.beginPath();
      ctx.moveTo(w * 0.12, h);
      ctx.lineTo(w * 0.12, h * 0.56);
      ctx.bezierCurveTo(w * 0.12, h * 0.1, w * 0.36, h * 0.04, w * 0.5, h * 0.03);
      ctx.bezierCurveTo(w * 0.64, h * 0.04, w * 0.88, h * 0.1, w * 0.88, h * 0.56);
      ctx.lineTo(w * 0.88, h);
      ctx.strokeStyle = `rgba(240, 174, 92, ${0.32 + emberPulse * 0.2})`;
      ctx.lineWidth = 2;
      ctx.stroke();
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
      accentColor="#dca058"
      channelCode="CH-04 · WATCH"
      smpteIntervalSec={19}
      renderScene={renderScene}
    />
  );
};
