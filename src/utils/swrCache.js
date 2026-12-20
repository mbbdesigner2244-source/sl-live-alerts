// Lightweight 0ms Stale-While-Revalidate localStorage cache + network speed helper

const PREFIX = 'sl_cache_v1_';

export function readSwrCache(key) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.data ?? null;
  } catch {
    return null;
  }
}

export function writeSwrCache(key, data) {
  if (typeof window === 'undefined' || data == null) return;
  try {
    localStorage.setItem(
      PREFIX + key,
      JSON.stringify({ t: Date.now(), data })
    );
  } catch {
    // Quota exceeded or private mode — silently skip
  }
}

export function isSlowNetwork() {
  if (typeof navigator === 'undefined') return false;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return false;
  if (conn.saveData) return true;
  const type = String(conn.effectiveType || '').toLowerCase();
  return type === 'slow-2g' || type === '2g' || type === '3g';
}

export function getAdaptiveIntervals() {
  const slow = isSlowNetwork();
  return {
    cricketMs: slow ? 12000 : 6000,
    newsMs: slow ? 30000 : 15000,
    waterMs: slow ? 180000 : 120000,
    weatherMs: slow ? 180000 : 120000,
  };
}

export async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}
