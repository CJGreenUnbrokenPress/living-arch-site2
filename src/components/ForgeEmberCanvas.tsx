/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Procedural HTML5 Canvas ambient forge-ember & crystalline granite dust layer.
 * Zero external assets. Honors prefers-reduced-motion and pauses cleanly off-screen.
 */

import React, { useEffect, useRef } from 'react';

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  speed: number;
  kind: 'ember' | 'gold' | 'dust';
}

interface ForgeEmberCanvasProps {
  density?: number;
  className?: string;
}

export const ForgeEmberCanvas: React.FC<ForgeEmberCanvasProps> = ({
  density = 34,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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
    let particles: EmberParticle[] = [];

    const spawnParticle = (initialY?: number): EmberParticle => {
      const roll = Math.random();
      const kind: EmberParticle['kind'] =
        roll < 0.45 ? 'ember' : roll < 0.72 ? 'gold' : 'dust';
      return {
        x: Math.random() * (width || 1200),
        y: initialY ?? (height || 800) + Math.random() * 40,
        vx: (Math.random() - 0.45) * 0.28,
        vy: -(0.16 + Math.random() * 0.44),
        radius: kind === 'dust' ? 0.9 + Math.random() * 1.2 : 1.2 + Math.random() * 2.1,
        alpha: kind === 'dust' ? 0.14 + Math.random() * 0.18 : 0.25 + Math.random() * 0.48,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.02,
        kind,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width || window.innerWidth);
      height = Math.max(1, rect.height || window.innerHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        particles = Array.from({ length: density }, () =>
          spawnParticle(Math.random() * height)
        );
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const drawParticles = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (animate) {
          p.phase += p.speed;
          p.x += p.vx + Math.sin(p.phase) * 0.18;
          p.y += p.vy;

          if (p.y < -16 || p.x < -24 || p.x > width + 24) {
            particles[i] = spawnParticle();
            continue;
          }
        }

        const flicker = animate ? 0.65 + 0.35 * Math.sin(p.phase * 1.4) : 0.7;
        const a = Math.max(0.04, p.alpha * flicker);

        if (p.kind === 'ember') {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3.2);
          grad.addColorStop(0, `rgba(251, 146, 60, ${a.toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(217, 119, 6, ${(a * 0.45).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(217, 119, 6, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 3.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'gold') {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2.8);
          grad.addColorStop(0, `rgba(253, 224, 71, ${a.toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(229, 193, 88, ${(a * 0.4).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(229, 193, 88, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 2.8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(148, 163, 184, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    if (reducedMotion) {
      drawParticles(false);
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    const tick = () => {
      if (!document.hidden) {
        drawParticles(true);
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
