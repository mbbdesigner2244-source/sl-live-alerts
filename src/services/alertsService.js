// Real-Time Data Services for SL Live Alerts
// Uses Department of Irrigation, Sri Lanka via waterlevels.lk (NO mock/fake alerts!)
import { fetchWithTimeout, writeSwrCache } from '../utils/swrCache';

export async function loadRealWaterLevels() {
  // 1. Try Cloudflare Pages Function /api/water-levels (network-only, no-store, 8s timeout)
  try {
    const res = await fetchWithTimeout(`/api/water-levels?t=${Date.now()}`, { cache: 'no-store' }, 8000);
    if (res.ok) {
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const data = await res.json();
        if (Array.isArray(data?.stations) && data.stations.length > 0) {
          writeSwrCache('water', data);
          return data;
        }
      }
    }
  } catch {}

  // 2. Direct public API fallback (works on local dev too)
  try {
    const ts = Date.now();
    const [levelsRes, reservoirsRes, spillingRes] = await Promise.all([
      fetch(`https://waterlevels.lk/api/levels?t=${ts}`, { cache: 'no-store' }),
      fetch(`https://waterlevels.lk/api/reservoirs?t=${ts}`, { cache: 'no-store' }),
      fetch(`https://waterlevels.lk/api/reservoirs?status=spilling&t=${ts}`, { cache: 'no-store' }),
    ]);
    const levelsData = levelsRes.ok ? await levelsRes.json() : { stations: [] };
    const reservoirsData = reservoirsRes.ok ? await reservoirsRes.json() : { reservoirs: [] };
    const spillingData = spillingRes.ok ? await spillingRes.json() : { reservoirs: [] };

    const stations = Array.isArray(levelsData.stations) ? levelsData.stations : [];
    const reservoirs = Array.isArray(reservoirsData.reservoirs) ? reservoirsData.reservoirs : [];
    const spillingReservoirs = Array.isArray(spillingData.reservoirs) ? spillingData.reservoirs : [];
    const alertStations = stations.filter((s) =>
      ['alert', 'minor', 'major'].includes(String(s.status || '').toLowerCase())
    );
    const watchStations = stations.filter((s) => String(s.status || '').toLowerCase() === 'watch');

    return {
      generatedAt: levelsData.generatedAt || new Date().toISOString(),
      newestReading: levelsData.newestReading || null,
      source: 'Department of Irrigation, Sri Lanka via waterlevels.lk',
      counts: {
        stations: stations.length,
        reservoirs: reservoirs.length,
        spilling: spillingReservoirs.length,
        alertStations: alertStations.length,
        watchStations: watchStations.length,
      },
      alertStations,
      stations,
      spillingReservoirs,
      reservoirs,
    };
  } catch {
    return {
      generatedAt: new Date().toISOString(),
      newestReading: null,
      source: 'Department of Irrigation, Sri Lanka via waterlevels.lk',
      counts: { stations: 0, reservoirs: 0, spilling: 0, alertStations: 0, watchStations: 0 },
      alertStations: [],
      stations: [],
      spillingReservoirs: [],
      reservoirs: [],
    };
  }
}

// Convert REAL waterlevels.lk alert gauges & spilling reservoirs into Alerts feed items
export function buildRealAlertsFromWater(waterData) {
  if (!waterData) return [];
  const alerts = [];

  for (const s of waterData.alertStations || []) {
    const st = String(s.status || '').toLowerCase();
    const severity = st === 'major' ? 'critical' : st === 'minor' ? 'high' : 'moderate';
    alerts.push({
      id: `wl-gauge-${s.id}`,
      category: 'flood',
      severity,
      district: (s.river || s.station || 'colombo').toLowerCase(),
      lat: s.latitude,
      lng: s.longitude,
      verified: true,
      timestamp: s.observedAt || waterData.generatedAt || new Date().toISOString(),
      source: 'Dept. of Irrigation (waterlevels.lk)',
      link: s.url || 'https://waterlevels.lk/',
      title: {
        si: `${s.river} — ${s.station} (${s.statusLabel || st.toUpperCase()})`,
        en: `${s.river} at ${s.station} — ${s.statusLabel || st.toUpperCase()}`,
        ta: `${s.river} (${s.station}) — ${s.statusLabel || st.toUpperCase()}`,
      },
      summary: {
        si: `වත්මන් ජල මට්ටම: ${s.level} ${s.unit || 'ft'} | අවදානම් සීමාව: ${s.marks?.alert ?? '—'} ft | තත්ත්වය: ${s.trend || 'steady'}.`,
        en: `Current level: ${s.level} ${s.unit || 'ft'} (Alert mark: ${s.marks?.alert ?? '—'} ft, Minor: ${s.marks?.minor ?? '—'} ft, Major: ${s.marks?.major ?? '—'} ft). Trend: ${s.trend || 'steady'}.`,
        ta: `தற்போதைய நீர்மட்டம்: ${s.level} ${s.unit || 'ft'} | எச்சரிக்கை அளவு: ${s.marks?.alert ?? '—'} ft.`,
      },
    });
  }

  for (const r of (waterData.spillingReservoirs || []).slice(0, 10)) {
    const flowTxt = r.flow?.cusecs != null ? ` • Discharge: ${r.flow.cusecs} cusecs` : '';
    const pctTxt = r.storagePercent != null ? `${r.storagePercent}%` : 'Full';
    alerts.push({
      id: `wl-res-${r.id}`,
      category: 'flood',
      severity: (r.storagePercent || 0) >= 98 ? 'high' : 'moderate',
      district: (r.district || 'anuradhapura').toLowerCase(),
      verified: true,
      timestamp: r.readingDay ? `${r.readingDay}T06:00:00Z` : waterData.generatedAt,
      source: 'Dept. of Irrigation (waterlevels.lk)',
      link: r.url || 'https://waterlevels.lk/',
      title: {
        si: `${r.name} ජලාශය වාන් දමයි (${r.district || ''})`,
        en: `${r.name} Reservoir Spilling (${r.district || ''})`,
        ta: `${r.name} நீர்த்தேக்கம் வழிந்தோடுகிறது (${r.district || ''})`,
      },
      summary: {
        si: `ජල ධාරිතාව: ${pctTxt}${flowTxt}. පහත් බිම්වල ජනතාව විමසිලිමත් වන්න.`,
        en: `Storage: ${pctTxt}${flowTxt}. Residents downstream should stay alert.`,
        ta: `நீர் கொள்ளளவு: ${pctTxt}${flowTxt}. தாழ்நில மக்கள் விழிப்புடன் இருக்கவும்.`,
      },
    });
  }

  return alerts;
}

export async function loadAlertsFeed() {
  // Never serve mock alerts; return empty unless real waterlevels.lk / live news provide them
  return { updatedAt: new Date().toISOString(), source: 'Live APIs Only', alerts: [] };
}

export async function loadWaterLevels() {
  return { updatedAt: new Date().toISOString(), waterBodies: {} };
}

export async function loadNewsFeed() {
  return { local: [], international: [] };
}

export async function loadSportsFeed() {
  return { liveMatch: null, scoreboards: {}, articles: [] };
}

export async function loadLotteryFeed() {
  try {
    const res = await fetch(`/data/lottery.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data?.draws) return data;
  } catch {}
  return { lastUpdated: '', draws: [] };
}

export async function loadLiveFeed(lang = 'si') {
  try {
    const res = await fetchWithTimeout(
      `/api/live-feed?lang=${encodeURIComponent(lang)}&t=${Date.now()}`,
      { cache: 'no-store' },
      8000
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) throw new Error('Not JSON');
    const data = await res.json();
    if (data?.news) writeSwrCache(`live_feed_${lang}`, data);
    return data;
  } catch {
    return null;
  }
}

export async function loadLiveCricket() {
  try {
    const res = await fetchWithTimeout(`/api/cricket-live?t=${Date.now()}`, { cache: 'no-store' }, 8000);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) throw new Error('Not JSON');
    const data = await res.json();
    if (Array.isArray(data?.matches) && data.matches.length > 0) {
      writeSwrCache('cricket', data);
    }
    return data;
  } catch {
    return null;
  }
}
