// Cloudflare Pages Function: /api/water-levels
// Live Department of Irrigation, Sri Lanka data via waterlevels.lk public API (Cache: 2 mins)

export async function onRequestGet(context) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, s-maxage=60, max-age=0',
  };

  const cacheUrl = new Request(context.request.url, { method: 'GET' });
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  if (cache) {
    const hit = await cache.match(cacheUrl);
    if (hit) return hit;
  }

  const reqHeaders = { 'User-Agent': 'SLLiveAlerts/2.0 (CloudflarePages)' };

  try {
    const [levelsRes, reservoirsRes, spillingRes] = await Promise.all([
      fetch('https://waterlevels.lk/api/levels', { headers: reqHeaders }),
      fetch('https://waterlevels.lk/api/reservoirs', { headers: reqHeaders }),
      fetch('https://waterlevels.lk/api/reservoirs?status=spilling', { headers: reqHeaders }),
    ]);

    const levelsData = levelsRes.ok ? await levelsRes.json() : { stations: [] };
    const reservoirsData = reservoirsRes.ok ? await reservoirsRes.json() : { reservoirs: [] };
    const spillingData = spillingRes.ok ? await spillingRes.json() : { reservoirs: [], count: 0 };

    const stations = Array.isArray(levelsData.stations) ? levelsData.stations : [];
    const reservoirs = Array.isArray(reservoirsData.reservoirs) ? reservoirsData.reservoirs : [];
    const spillingReservoirs = Array.isArray(spillingData.reservoirs) ? spillingData.reservoirs : [];

    // River gauges currently at alert, minor, or major flood status
    const alertStations = stations.filter((s) =>
      ['alert', 'minor', 'major'].includes(String(s.status || '').toLowerCase())
    );
    const watchStations = stations.filter((s) => String(s.status || '').toLowerCase() === 'watch');

    const payload = {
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

    const response = new Response(JSON.stringify(payload), { status: 200, headers });
    if (cache && context.waitUntil) {
      context.waitUntil(cache.put(cacheUrl, response.clone()));
    }
    return response;
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: 'WATERLEVELS_UNAVAILABLE',
        message: err.message,
        counts: { stations: 0, reservoirs: 0, spilling: 0, alertStations: 0, watchStations: 0 },
        alertStations: [],
        stations: [],
        spillingReservoirs: [],
        reservoirs: [],
      }),
      { status: 200, headers }
    );
  }
}
