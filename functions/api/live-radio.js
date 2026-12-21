// Live Sri Lanka Internet Radio API via Radio Browser (HTTPS-only, active streams)
// Edge cached 30 min, 4000ms timeout, multi-mirror resilient.

const MIRRORS = [
  'https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/LK?hidebroken=true&order=clickcount&reverse=true&limit=40',
  'https://fi1.api.radio-browser.info/json/stations/bycountrycodeexact/LK?hidebroken=true&order=clickcount&reverse=true&limit=40',
  'https://fr1.api.radio-browser.info/json/stations/bycountrycodeexact/LK?hidebroken=true&order=clickcount&reverse=true&limit=40',
];

const PRIORITY_KEYWORDS = [
  'hiru fm',
  'sirasa',
  'derana',
  'neth fm',
  'shakthi',
  'sooriyan',
  'shaa fm',
  'gold fm',
  'yes fm',
  'slbc',
  'lakhanda',
  'siyatha',
  'sun fm',
  'kiss fm',
  'rangiri',
];

const CACHE_TTL = 1800; // 30 minutes

function priorityRank(name = '') {
  const low = name.toLowerCase();
  const idx = PRIORITY_KEYWORDS.findIndex((k) => low.includes(k));
  return idx >= 0 ? idx : 99;
}

async function fetchJsonWithTimeout(url, ms = 4000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'SLLiveAlerts/1.0 (+https://sl-live-alerts.pages.dev)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function onRequestGet(context) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': `public, s-maxage=${CACHE_TTL}, max-age=300`,
  };

  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const cacheKey = new Request('https://sl-live-alerts.internal/api/live-radio-v1');

  if (cache) {
    try {
      const hit = await cache.match(cacheKey);
      if (hit) {
        const h = new Headers(hit.headers);
        h.set('X-Cache', 'HIT');
        return new Response(hit.body, { status: 200, headers: h });
      }
    } catch {}
  }

  let raw = null;
  let usedMirror = '';
  for (const url of MIRRORS) {
    try {
      const data = await fetchJsonWithTimeout(url, 4000);
      if (Array.isArray(data) && data.length > 0) {
        raw = data;
        usedMirror = url;
        break;
      }
    } catch {}
  }

  if (!raw) {
    return new Response(
      JSON.stringify({
        error: 'unavailable',
        stations: [],
        updatedAt: new Date().toISOString(),
      }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  const seen = new Set();
  const stations = raw
    .filter((s) => {
      const streamUrl = String(s.url_resolved || s.url || '').trim();
      return streamUrl.startsWith('https://') && s.lastcheckok === 1 && s.name?.trim();
    })
    .map((s) => ({
      id: s.stationuuid || s.name.trim(),
      name: s.name.trim(),
      url: String(s.url_resolved || s.url).trim(),
      favicon: String(s.favicon || '').startsWith('https://') ? s.favicon : '',
      tags: String(s.tags || '').slice(0, 60),
      bitrate: Number(s.bitrate) || 0,
      language: String(s.language || '').trim(),
      votes: Number(s.clickcount) || 0,
    }))
    .filter((s) => {
      const k = s.name.toLowerCase().replace(/[^a-z0-9]+/g, '');
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => {
      const pa = priorityRank(a.name);
      const pb = priorityRank(b.name);
      if (pa !== pb) return pa - pb;
      return b.votes - a.votes;
    })
    .slice(0, 32);

  const body = JSON.stringify({
    updatedAt: new Date().toISOString(),
    source: 'Radio Browser API',
    mirror: usedMirror,
    count: stations.length,
    stations,
  });

  if (cache && stations.length > 0) {
    context.waitUntil?.(
      cache.put(cacheKey, new Response(body, { status: 200, headers }))
    );
  }

  return new Response(body, { status: 200, headers });
}
