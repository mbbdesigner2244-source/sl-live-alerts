/**
 * Zero-Re-render Scroll Compact Engine (120Hz GPU smooth)
 * Writes data-compact="true" | "false" directly to <html> — ZERO React setState on scroll!
 * Hysteresis: enter > 85px, exit < 20px, with 360ms cooldown lock to prevent feedback jitter.
 */
let initialized = false;

export function initScrollCompactEngine() {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') return;
  initialized = true;

  const root = document.documentElement;
  let compact = false;
  let lastToggle = 0;
  let ticking = false;

  root.dataset.compact = 'false';

  const apply = () => {
    ticking = false;
    const now = Date.now();
    if (now - lastToggle < 360) return;

    const y = window.scrollY || window.pageYOffset || 0;
    if (!compact && y > 85) {
      compact = true;
      lastToggle = now;
      root.dataset.compact = 'true';
    } else if (compact && y < 20) {
      compact = false;
      lastToggle = now;
      root.dataset.compact = 'false';
    }
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(apply);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
}
