import { FALLBACK_ALERTS } from '../data/fallbackAlerts';
import { FALLBACK_NEWS } from '../data/fallbackNews';
import { SRI_LANKA_WATER_BODIES } from '../data/sriLankaWaterBodies';

const LS_ALERTS_CACHE = 'sl_alerts_feed_cache_v1';
const LS_WATER_CACHE = 'sl_alerts_water_cache_v1';
const LS_NEWS_CACHE = 'sl_alerts_news_cache_v1';

// Deterministic realistic fallback water readings if JSON not fetched
export function buildFallbackWaterLevels() {
  const levels = {};
  SRI_LANKA_WATER_BODIES.forEach((wb, idx) => {
    // Give realistic spread with a few high/open spill gates so dashboard highlights risk clearly
    const base = 42 + ((idx * 17) % 52);
    const levelPct = wb.id === 'rajanganaya' ? 94 : wb.id === 'kelani_ganga' ? 86 : wb.id === 'kala_wewa' ? 91 : wb.id === 'kalu_ganga' ? 84 : base;
    const spillStatus =
      levelPct >= 90 ? 'open' : levelPct >= 82 ? 'partial' : 'closed';
    const dischargeM3s = Number(
      (wb.normalFlowM3s * (levelPct >= 90 ? 2.3 : levelPct >= 82 ? 1.55 : 0.85)).toFixed(1)
    );
    levels[wb.id] = {
      id: wb.id,
      levelPct,
      spillStatus,
      gatesOpenCount: spillStatus === 'open' ? (idx % 4) + 2 : spillStatus === 'partial' ? 1 : 0,
      dischargeM3s,
      trend: levelPct >= 82 ? 'rising' : idx % 3 === 0 ? 'falling' : 'steady',
      updatedAt: new Date().toISOString(),
    };
  });
  return {
    updatedAt: new Date().toISOString(),
    source: 'Offline / Baseline Telemetry',
    waterBodies: levels,
  };
}

export async function loadAlertsFeed() {
  try {
    const res = await fetch(`/data/alerts.json?t=${Math.floor(Date.now() / 60000)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (Array.isArray(data?.alerts) && data.alerts.length > 0) {
      try {
        localStorage.setItem(LS_ALERTS_CACHE, JSON.stringify(data));
      } catch {}
      return data;
    }
    throw new Error('Empty alerts JSON');
  } catch {
    try {
      const cached = localStorage.getItem(LS_ALERTS_CACHE);
      if (cached) return JSON.parse(cached);
    } catch {}
    return {
      updatedAt: new Date().toISOString(),
      source: 'Built-in Fallback Data',
      alerts: FALLBACK_ALERTS,
    };
  }
}

export async function loadWaterLevels() {
  try {
    const res = await fetch(`/data/water_levels.json?t=${Math.floor(Date.now() / 60000)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data?.waterBodies && Object.keys(data.waterBodies).length > 0) {
      try {
        localStorage.setItem(LS_WATER_CACHE, JSON.stringify(data));
      } catch {}
      return data;
    }
    throw new Error('Empty water levels JSON');
  } catch {
    try {
      const cached = localStorage.getItem(LS_WATER_CACHE);
      if (cached) return JSON.parse(cached);
    } catch {}
    return buildFallbackWaterLevels();
  }
}

export async function loadNewsFeed() {
  try {
    const res = await fetch(`/data/news.json?t=${Math.floor(Date.now() / 60000)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if ((data?.local?.length || 0) + (data?.international?.length || 0) > 0) {
      try {
        localStorage.setItem(LS_NEWS_CACHE, JSON.stringify(data));
      } catch {}
      return data;
    }
    throw new Error('Empty news JSON');
  } catch {
    try {
      const cached = localStorage.getItem(LS_NEWS_CACHE);
      if (cached) return JSON.parse(cached);
    } catch {}
    return FALLBACK_NEWS;
  }
}

export async function loadSportsFeed() {
  try {
    const res = await fetch(`/data/sports.json?t=${Math.floor(Date.now() / 60000)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data) return data;
  } catch {}
  return { liveMatch: null, articles: [] };
}

export async function loadLotteryFeed() {
  try {
    const res = await fetch(`/data/lottery.json?t=${Math.floor(Date.now() / 60000)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data?.draws) return data;
  } catch {}
  return { lastUpdated: '', draws: [] };
}

// Real-time Cloudflare Pages Function feed (localized News + ESPN Multi-Sports Scoreboards)
export async function loadLiveFeed(lang = 'si') {
  try {
    const res = await fetch(`/api/live-feed?lang=${encodeURIComponent(lang)}&t=${Math.floor(Date.now() / 120000)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) throw new Error('Not JSON');
    return await res.json();
  } catch {
    return null;
  }
}
