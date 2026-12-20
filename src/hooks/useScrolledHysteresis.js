import { useEffect, useState } from 'react';

/**
 * Zero-jitter scroll detection using hysteresis + passive listener + requestAnimationFrame.
 * Enters compact mode at > enterY (56px), returns to expanded at < exitY (16px).
 */
export function useScrolledHysteresis(enterY = 56, exitY = 16) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;
      setIsScrolled((prev) => {
        if (!prev && y > enterY) return true;
        if (prev && y < exitY) return false;
        return prev;
      });
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [enterY, exitY]);

  return isScrolled;
}
