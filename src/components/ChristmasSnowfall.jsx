import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

// Developer-only config switch (UI has NO toggle button — snowfall is Always ON while true)
export const FESTIVE_MODE = true;

function detectIsDark() {
  if (typeof document === 'undefined') return true;
  const html = document.documentElement;
  const attr = html.getAttribute('data-theme');
  if (attr === 'light') return false;
  if (attr === 'dark') return true;
  if (html.classList.contains('dark')) return true;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
}

function drawCrystalSnowflake(ctx, x, y, radius, rotation, isDark, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.lineCap = 'round';

  const branches = 6;
  ctx.lineWidth = Math.max(1.1, radius * 0.16);

  if (isDark) {
    ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 0.95).toFixed(2)})`;
    ctx.shadowBlur = 9;
    ctx.shadowColor = 'rgba(186, 230, 253, 0.85)';
  } else {
    ctx.strokeStyle = `rgba(56, 189, 248, ${Math.min(1, alpha * 0.78).toFixed(2)})`;
    ctx.shadowBlur = 5;
    ctx.shadowColor = 'rgba(14, 165, 233, 0.35)';
  }

  for (let i = 0; i < branches; i++) {
    ctx.rotate((Math.PI * 2) / branches);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    // Tiny V-ticks on each branch for crisp 6-point crystal look
    ctx.moveTo(0, -radius * 0.52);
    ctx.lineTo(-radius * 0.28, -radius * 0.78);
    ctx.moveTo(0, -radius * 0.52);
    ctx.lineTo(radius * 0.28, -radius * 0.78);
    ctx.stroke();
  }

  // Soft glowing core dot
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.2, radius * 0.2), 0, Math.PI * 2);
  ctx.fillStyle = isDark
    ? `rgba(255, 255, 255, ${Math.min(1, alpha).toFixed(2)})`
    : 'rgba(255, 255, 255, 0.96)';
  ctx.fill();

  ctx.restore();
}

export default function ChristmasSnowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!FESTIVE_MODE) return;
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = null;
    let isDark = detectIsDark();

    let width = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 375);
    let height = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 667);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const configureSize = () => {
      width = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 375);
      height = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 667);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    configureSize();

    const makeFlake = (randomY = true) => {
      const roll = Math.random();
      // 3 distinct depth layers: ~50% background, ~32% midground, ~18% foreground 6-point crystal
      const layer = roll < 0.5 ? 0 : roll < 0.82 ? 1 : 2;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -18 - Math.random() * 24,
        r:
          layer === 0
            ? 1.1 + Math.random() * 1.4
            : layer === 1
            ? 2.2 + Math.random() * 1.8
            : 6 + Math.random() * 5,
        speedY:
          layer === 0
            ? 0.45 + Math.random() * 0.45
            : layer === 1
            ? 0.85 + Math.random() * 0.65
            : 0.65 + Math.random() * 0.55,
        swayAmp: layer === 0 ? 0.25 + Math.random() * 0.45 : layer === 1 ? 0.5 + Math.random() * 0.75 : 0.7 + Math.random() * 0.8,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() < 0.5 ? -1 : 1) * (0.004 + Math.random() * 0.01),
        alpha: layer === 0 ? 0.52 + Math.random() * 0.25 : layer === 1 ? 0.72 + Math.random() * 0.22 : 0.84 + Math.random() * 0.16,
        tintBlue: Math.random() < 0.35,
        layer,
      };
    };

    const targetCount = width < 640 ? 55 : 110;
    const flakes = Array.from({ length: targetCount }, () => makeFlake(true));

    // Snow-dust puff particles triggered when user clicks/taps buttons
    const puffs = [];
    const spawnPuff = (x, y) => {
      const count = 7;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.12 - Math.random() * Math.PI * 0.76; // mostly upward fan
        const speed = 1.2 + Math.random() * 2.4;
        puffs.push({
          x: x + (Math.random() - 0.5) * 26,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          r: 1.8 + Math.random() * 2.6,
          life: 0,
          maxLife: 26 + Math.floor(Math.random() * 14), // ~500ms at 60fps
        });
      }
      if (puffs.length > 80) puffs.splice(0, puffs.length - 80);
    };

    const handleClick = (e) => {
      const target = e.target?.closest?.('.snow-cap-btn, button');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const px = e.clientX || rect.left + rect.width / 2;
      const py = e.clientY ? Math.min(e.clientY, rect.top + 8) : rect.top;
      spawnPuff(px, py);
    };

    // Instant theme adaptation via MutationObserver
    const observer = new MutationObserver(() => {
      isDark = detectIsDark();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });

    const handleResize = () => {
      configureSize();
      const desired = width < 640 ? 55 : 110;
      while (flakes.length < desired) flakes.push(makeFlake(true));
      if (flakes.length > desired) flakes.length = desired;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('click', handleClick, { passive: true });

    let tick = 0;
    const render = () => {
      if (document.visibilityState === 'hidden') {
        rafId = requestAnimationFrame(render);
        return;
      }

      tick++;
      ctx.clearRect(0, 0, width, height);

      // Falling 3-layer snowflakes
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp;
        f.rotation += f.rotSpeed;

        if (f.y > height + 18) {
          f.y = -18;
          f.x = Math.random() * width;
        }
        if (f.x > width + 18) f.x = -18;
        if (f.x < -18) f.x = width + 18;

        if (f.layer === 2) {
          drawCrystalSnowflake(ctx, f.x, f.y, f.r, f.rotation, isDark, f.alpha);
          continue;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);

        if (isDark) {
          ctx.fillStyle = f.tintBlue
            ? `rgba(186, 230, 253, ${f.alpha.toFixed(2)})`
            : `rgba(255, 255, 255, ${f.alpha.toFixed(2)})`;
          ctx.shadowBlur = f.layer === 1 ? 8 : 3;
          ctx.shadowColor = 'rgba(186, 230, 253, 0.72)';
          ctx.fill();
        } else {
          // Crisp light-mode contrast: white fill + icy blue rim + soft glow
          ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
          ctx.shadowBlur = f.layer === 1 ? 6 : 3;
          ctx.shadowColor = 'rgba(14, 165, 233, 0.35)';
          ctx.fill();
          ctx.lineWidth = f.layer === 1 ? 0.95 : 0.75;
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
          ctx.stroke();
        }
      }

      // Click snow-puff dust burst
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08; // light gravity settle
        const t = 1 - p.life / p.maxLife;
        if (t <= 0) {
          puffs.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * t, 0, Math.PI * 2);
        if (isDark) {
          ctx.fillStyle = `rgba(255, 255, 255, ${(t * 0.95).toFixed(2)})`;
          ctx.shadowBlur = 7;
          ctx.shadowColor = 'rgba(186, 230, 253, 0.9)';
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${(t * 0.95).toFixed(2)})`;
          ctx.strokeStyle = `rgba(56, 189, 248, ${(t * 0.75).toFixed(2)})`;
          ctx.lineWidth = 0.9;
          ctx.shadowBlur = 4;
          ctx.shadowColor = 'rgba(14, 165, 233, 0.4)';
          ctx.fill();
          ctx.stroke();
        }
      }

      ctx.shadowBlur = 0;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  if (!FESTIVE_MODE || typeof document === 'undefined') return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      id="sl-christmas-snowfall"
      aria-hidden="true"
      className="no-print"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    />,
    document.body
  );
}
