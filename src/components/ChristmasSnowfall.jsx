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

/**
 * Pre-renders 4 reusable offscreen snowflake sprites ONCE (and on theme switch).
 * All glow / outline / vector crystal detail is baked in so the 60fps loop ONLY calls drawImage().
 */
function buildSnowSprites(isDark) {
  const makeSoftFlake = (dim, radius, isMedium) => {
    const c = document.createElement('canvas');
    c.width = dim;
    c.height = dim;
    const g = c.getContext('2d');
    const mid = dim / 2;

    if (isDark) {
      const grad = g.createRadialGradient(mid, mid, 0, mid, mid, mid - 1);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      grad.addColorStop(0.42, isMedium ? 'rgba(186, 230, 253, 0.85)' : 'rgba(255, 255, 255, 0.65)');
      grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, dim, dim);
    } else {
      // Crisp icy-blue rim + bright white center baked in (clearly pops on light mode)
      const grad = g.createRadialGradient(mid, mid, 0, mid, mid, radius * 1.45);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      grad.addColorStop(0.6, 'rgba(224, 242, 254, 0.9)');
      grad.addColorStop(0.85, 'rgba(56, 189, 248, 0.58)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, dim, dim);
    }
    return c;
  };

  const makeCrystalSprite = (dim, variant) => {
    const c = document.createElement('canvas');
    c.width = dim;
    c.height = dim;
    const g = c.getContext('2d');
    const mid = dim / 2;
    const arm = mid * 0.66;

    g.translate(mid, mid);
    g.lineCap = 'round';

    if (isDark) {
      // Soft halo baked underneath
      const halo = g.createRadialGradient(0, 0, 1, 0, 0, mid);
      halo.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
      halo.addColorStop(0.5, 'rgba(186, 230, 253, 0.22)');
      halo.addColorStop(1, 'rgba(186, 230, 253, 0)');
      g.fillStyle = halo;
      g.fillRect(-mid, -mid, dim, dim);

      g.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    } else {
      g.strokeStyle = 'rgba(14, 165, 233, 0.72)';
    }

    g.lineWidth = variant === 0 ? 1.8 : 1.5;
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -arm);
      const branchAt = variant === 0 ? 0.54 : 0.62;
      const spread = variant === 0 ? 0.26 : 0.22;
      g.moveTo(0, -arm * branchAt);
      g.lineTo(-arm * spread, -arm * (branchAt + 0.24));
      g.moveTo(0, -arm * branchAt);
      g.lineTo(arm * spread, -arm * (branchAt + 0.24));
      if (variant === 1) {
        g.moveTo(0, -arm * 0.34);
        g.lineTo(-arm * 0.16, -arm * 0.48);
        g.moveTo(0, -arm * 0.34);
        g.lineTo(arm * 0.16, -arm * 0.48);
      }
      g.stroke();
    }

    g.beginPath();
    g.arc(0, 0, 2.2, 0, Math.PI * 2);
    g.fillStyle = '#ffffff';
    g.fill();

    return c;
  };

  return [
    makeSoftFlake(16, 4.5, false), // 0: small soft flake
    makeSoftFlake(24, 7.0, true),  // 1: medium soft flake
    makeCrystalSprite(36, 0),      // 2: 6-point crystal A
    makeCrystalSprite(36, 1),      // 3: 6-point crystal B
  ];
}

function ChristmasSnowfallInner() {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!FESTIVE_MODE) return;
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let rafId = null;
    let isDark = detectIsDark();
    let sprites = buildSnowSprites(isDark);

    const isLowSpecMobile = () =>
      (window.innerWidth || 375) < 768 || (navigator.hardwareConcurrency || 4) <= 4;

    const getFlakeCount = () => (isLowSpecMobile() ? 36 : 65);

    let width = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 375);
    let height = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 667);

    const configureSize = () => {
      width = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 375);
      height = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 667);
      const maxDpr = width < 768 ? 1.25 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    configureSize();

    const makeFlake = (randomY = true) => {
      const roll = Math.random();
      const spriteIdx = roll < 0.48 ? 0 : roll < 0.8 ? 1 : roll < 0.9 ? 2 : 3;
      const size =
        spriteIdx === 0
          ? 7 + Math.random() * 5
          : spriteIdx === 1
          ? 12 + Math.random() * 6
          : 15 + Math.random() * 9;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -size - Math.random() * 24,
        size,
        half: size / 2,
        speedY:
          spriteIdx === 0
            ? 0.42 + Math.random() * 0.42
            : spriteIdx === 1
            ? 0.78 + Math.random() * 0.58
            : 0.62 + Math.random() * 0.48,
        swayAmp: spriteIdx === 0 ? 0.25 + Math.random() * 0.35 : 0.48 + Math.random() * 0.65,
        swayFreq: 0.0007 + Math.random() * 0.0009,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() < 0.5 ? -1 : 1) * (0.004 + Math.random() * 0.008),
        alpha: spriteIdx === 0 ? 0.58 : spriteIdx === 1 ? 0.82 : 0.92,
        spriteIdx,
      };
    };

    const flakes = Array.from({ length: getFlakeCount() }, () => makeFlake(true));

    // Lightweight click snow-dust puff using cached small sprite (zero draw path overhead)
    const puffs = [];
    const spawnPuff = (x, y) => {
      for (let i = 0; i < 6; i++) {
        const angle = -Math.PI * 0.14 - Math.random() * Math.PI * 0.72;
        const speed = 1.2 + Math.random() * 2.1;
        puffs.push({
          x: x + (Math.random() - 0.5) * 24,
          y: y + (Math.random() - 0.5) * 4,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          size: 7 + Math.random() * 6,
          life: 0,
          maxLife: 28,
        });
      }
      if (puffs.length > 48) puffs.splice(0, puffs.length - 48);
    };

    const handleClick = (e) => {
      const target = e.target?.closest?.('.snow-cap-btn');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      spawnPuff(e.clientX || rect.left + rect.width / 2, Math.min(e.clientY || rect.top, rect.top + 8));
    };

    const observer = new MutationObserver(() => {
      const nextDark = detectIsDark();
      if (nextDark !== isDark) {
        isDark = nextDark;
        sprites = buildSnowSprites(isDark);
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });

    const handleResize = () => {
      configureSize();
      const desired = getFlakeCount();
      while (flakes.length < desired) flakes.push(makeFlake(true));
      if (flakes.length > desired) flakes.length = desired;
    };

    let lastTime = performance.now();
    let paused = document.hidden;

    const render = (now) => {
      if (paused) {
        rafId = null;
        return;
      }

      const dt = Math.min(Math.max((now - lastTime) / 16.67, 0.25), 2.0);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Pure drawImage loop — zero shadowBlur, zero vector paths, GPU composited
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        f.x += Math.sin(now * f.swayFreq + f.phase) * f.swayAmp * dt;

        if (f.y > height + f.size) {
          f.y = -f.size;
          f.x = Math.random() * width;
        }
        if (f.x > width + f.size) f.x = -f.size;
        else if (f.x < -f.size) f.x = width + f.size;

        ctx.globalAlpha = f.alpha;
        const spr = sprites[f.spriteIdx];
        if (f.spriteIdx >= 2) {
          f.rotation += f.rotSpeed * dt;
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rotation);
          ctx.drawImage(spr, -f.half, -f.half, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(spr, f.x - f.half, f.y - f.half, f.size, f.size);
        }
      }

      // Click snow-puff burst (drawImage only)
      if (puffs.length > 0) {
        const puffSpr = sprites[0];
        for (let i = puffs.length - 1; i >= 0; i--) {
          const p = puffs[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            puffs.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 0.08 * dt;
          const t = 1 - p.life / p.maxLife;
          const s = p.size * t;
          ctx.globalAlpha = t;
          ctx.drawImage(puffSpr, p.x - s / 2, p.y - s / 2, s, s);
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        paused = true;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        paused = false;
        lastTime = performance.now();
        if (!rafId) rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('click', handleClick, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    if (!paused) rafId = requestAnimationFrame(render);

    return () => {
      paused = true;
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('click', handleClick);
      document.removeEventListener('visibilitychange', handleVisibility);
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
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 9999,
        transform: 'translate3d(0,0,0)',
        willChange: 'transform',
        contain: 'strict',
      }}
    />,
    document.body
  );
}

export default React.memo(ChristmasSnowfallInner);
