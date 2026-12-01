/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Procedural HTML5 Canvas multi-layer forge-ember, spark-streak & reactive physics burst engine.
 * Zero external assets. Honors prefers-reduced-motion and pauses cleanly off-screen.
 */

import React, { useEffect, useRef } from 'react';

export interface ForgeBurstEvent {
  id: number;
  /** Normalized horizontal position (0..1) inside the canvas */
  xNorm: number;
  /** Normalized vertical position (0..1) inside the canvas */
  yNorm: number;
  /** Hex or RGB accent color for the burst */
  color: string;
  /** Number of burst sparks */
  count?: number;
}

interface AmbientParticle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  speed: number;
  sway: number;
  kind: 'ember' | 'gold' | 'spark' | 'dust';
}

interface BurstParticle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  color: string;
}

interface ForgeEmberCanvasProps {
  density?: number;
  bursts?: ForgeBurstEvent[];
  className?: string;
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b];
    }
  }
  return [251, 191, 36];
}

export const ForgeEmberCanvas: React.FC<ForgeEmberCanvasProps> = ({
  density = 34,
  bursts,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstQueueRef = useRef<ForgeBurstEvent[]>([]);
  const processedBurstIdsRef = useRef<Set<number>>(new Set());

  // Enqueue any newly arrived burst events without restarting the animation loop
  useEffect(() => {
    if (!bursts || bursts.length === 0) return;
    for (const evt of bursts) {
      if (!processedBurstIdsRef.current.has(evt.id)) {
        processedBurstIdsRef.current.add(evt.id);
        burstQueueRef.current.push(evt);
        // Prevent unbounded set growth over long sessions
        if (processedBurstIdsRef.current.size > 120) {
          const oldest = processedBurstIdsRef.current.values().next().value;
          if (oldest !== undefined) processedBurstIdsRef.current.delete(oldest);
        }
      }
    }
  }, [bursts]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let ambient: AmbientParticle[] = [];
    const activeBursts: BurstParticle[] = [];

    const spawnAmbient = (initialY?: number): AmbientParticle => {
      const roll = Math.random();
      const kind: AmbientParticle['kind'] =
        roll < 0.38 ? 'ember' : roll < 0.64 ? 'gold' : roll < 0.8 ? 'spark' : 'dust';
      const x = Math.random() * (width || 1200);
      const y = initialY ?? (height || 800) + Math.random() * 44;
      return {
        x,
        y,
        prevX: x,
        prevY: y,
        vx:
          kind === 'spark'
            ? (Math.random() - 0.35) * 0.85
            : (Math.random() - 0.45) * 0.28,
        vy:
          kind === 'spark'
            ? -(0.75 + Math.random() * 1.15)
            : kind === 'dust'
              ? -(0.08 + Math.random() * 0.22)
              : -(0.18 + Math.random() * 0.46),
        radius:
          kind === 'dust'
            ? 0.85 + Math.random() * 1.1
            : kind === 'spark'
              ? 0.9 + Math.random() * 0.9
              : 1.3 + Math.random() * 2.1,
        alpha:
          kind === 'dust'
            ? 0.14 + Math.random() * 0.18
            : kind === 'spark'
              ? 0.55 + Math.random() * 0.4
              : 0.28 + Math.random() * 0.48,
        phase: Math.random() * Math.PI * 2,
        speed: kind === 'spark' ? 0.045 + Math.random() * 0.04 : 0.014 + Math.random() * 0.022,
        sway: kind === 'spark' ? 0.32 : kind === 'dust' ? 0.12 : 0.22,
        kind,
      };
    };

    const emitBurst = (evt: ForgeBurstEvent) => {
      const count = evt.count ?? 22;
      const cx = evt.xNorm * width;
      const cy = evt.yNorm * height;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 1.1 + Math.random() * 3.4;
        activeBursts.push({
          x: cx,
          y: cy,
          prevX: cx,
          prevY: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.55,
          life: 0,
          maxLife: 28 + Math.random() * 26,
          radius: 1.2 + Math.random() * 1.9,
          color: evt.color,
        });
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width || window.innerWidth);
      height = Math.max(1, rect.height || window.innerHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (ambient.length === 0 && density > 0) {
        ambient = Array.from({ length: density }, () =>
          spawnAmbient(Math.random() * height)
        );
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      // Drain burst queue
      if (animate && burstQueueRef.current.length > 0) {
        const queued = burstQueueRef.current.splice(0, burstQueueRef.current.length);
        queued.forEach(emitBurst);
      }

      // 1. Ambient multi-layer forge embers, sparks & granite dust
      for (let i = 0; i < ambient.length; i++) {
        const p = ambient[i];
        if (animate) {
          p.prevX = p.x;
          p.prevY = p.y;
          p.phase += p.speed;
          p.x += p.vx + Math.sin(p.phase) * p.sway;
          p.y += p.vy;

          if (p.y < -20 || p.x < -30 || p.x > width + 30) {
            ambient[i] = spawnAmbient();
            continue;
          }
        }

        const flicker = animate ? 0.6 + 0.4 * Math.sin(p.phase * 1.6) : 0.65;
        const a = Math.max(0.04, p.alpha * flicker);

        if (p.kind === 'spark') {
          // Crisp incandescent spark streak with bright core
          ctx.strokeStyle = `rgba(254, 240, 138, ${a.toFixed(3)})`;
          ctx.lineWidth = p.radius * 1.15;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x - (p.x - p.prevX) * 4.2, p.y - (p.y - p.prevY) * 4.2);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 255, 255, ${(a * 0.85).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 0.65, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'ember') {
          // Soft trailing heat tail + molten ember bloom
          if (animate) {
            ctx.strokeStyle = `rgba(234, 88, 12, ${(a * 0.35).toFixed(3)})`;
            ctx.lineWidth = p.radius * 0.9;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p.x - (p.x - p.prevX) * 3.5, p.y - (p.y - p.prevY) * 3.5);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }

          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3.4);
          grad.addColorStop(0, `rgba(254, 215, 170, ${a.toFixed(3)})`);
          grad.addColorStop(0.32, `rgba(251, 146, 60, ${(a * 0.78).toFixed(3)})`);
          grad.addColorStop(0.68, `rgba(217, 119, 6, ${(a * 0.32).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(217, 119, 6, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 3.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'gold') {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3.0);
          grad.addColorStop(0, `rgba(254, 249, 195, ${a.toFixed(3)})`);
          grad.addColorStop(0.42, `rgba(250, 204, 21, ${(a * 0.62).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(229, 193, 88, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 3.0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(148, 163, 184, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Reactive directional physics spark bursts (captures, explosions, gate unlocks)
      for (let i = activeBursts.length - 1; i >= 0; i--) {
        const b = activeBursts[i];
        b.prevX = b.x;
        b.prevY = b.y;
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.94;
        b.vy = b.vy * 0.94 + 0.045; // Subtle downward gravity arc
        b.life += 1;

        if (b.life >= b.maxLife) {
          activeBursts.splice(i, 1);
          continue;
        }

        const progress = b.life / b.maxLife;
        const alpha = Math.max(0, (1 - progress) * (1 - progress * 0.35));
        const [r, g, bl] = hexToRgbTuple(b.color);

        // Glowing directional spark streak
        ctx.strokeStyle = `rgba(${r}, ${g}, ${bl}, ${(alpha * 0.9).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, b.radius * (1 - progress * 0.45));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(b.prevX - b.vx * 1.4, b.prevY - b.vy * 1.4);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // Hot specular core
        ctx.fillStyle = `rgba(255, 252, 235, ${(alpha * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (reducedMotion) {
      drawFrame(false);
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    const tick = () => {
      if (!document.hidden) {
        drawFrame(true);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
};
