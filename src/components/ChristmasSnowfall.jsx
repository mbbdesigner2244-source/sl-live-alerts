import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export default function ChristmasSnowfall({ enabled = true }) {
  const canvasRef = useRef(null);
  const { resolvedTheme } = useApp();

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 640;
    const flakeCount = isMobile ? 38 : 76;

    const flakes = Array.from({ length: flakeCount }, (_, i) => {
      const layer = i % 3; // 0=far small, 1=mid, 2=near soft large
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer === 0 ? 1.2 + Math.random() * 1.1 : layer === 1 ? 2.1 + Math.random() * 1.4 : 3.2 + Math.random() * 1.8,
        speedY: layer === 0 ? 0.45 + Math.random() * 0.4 : layer === 1 ? 0.8 + Math.random() * 0.6 : 1.2 + Math.random() * 0.7,
        swayAmp: 0.4 + Math.random() * 0.8,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        alpha: layer === 0 ? 0.45 : layer === 1 ? 0.68 : 0.82,
        layer,
      };
    });

    const isDark = resolvedTheme === 'dark';

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    let tick = 0;
    const draw = () => {
      if (document.visibilityState === 'hidden') {
        rafId = requestAnimationFrame(draw);
        return;
      }
      tick++;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY;
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp;
        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        if (isDark) {
          ctx.fillStyle = `rgba(255, 255, 255, ${(f.alpha * 0.82).toFixed(2)})`;
          ctx.shadowBlur = f.layer === 2 ? 8 : 3;
          ctx.shadowColor = 'rgba(226, 240, 255, 0.7)';
        } else {
          // Light Mode: crisp ice-blue / silver flakes clearly visible on snow-white background
          ctx.fillStyle =
            f.layer === 1
              ? `rgba(148, 163, 184, ${(f.alpha * 0.62).toFixed(2)})`
              : `rgba(56, 130, 246, ${(f.alpha * 0.44).toFixed(2)})`;
          ctx.shadowBlur = f.layer === 2 ? 5 : 0;
          ctx.shadowColor = 'rgba(56, 130, 246, 0.35)';
        }
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [enabled, resolvedTheme]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="no-print fixed inset-0 w-full h-full pointer-events-none z-40"
    />
  );
}
