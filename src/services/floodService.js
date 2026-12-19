// Open-Meteo Flood API (GloFAS) live River Discharge fetcher (free, no key)
const dischargeCache = new Map();

export async function fetchRiverDischarge(lat, lng) {
  const key = `${lat.toFixed(2)}_${lng.toFixed(2)}`;
  const cached = dischargeCache.get(key);
  if (cached && Date.now() - cached.ts < 10 * 60 * 1000) {
    return cached.value;
  }

  const url =
    `https://flood-api.open-meteo.com/v1/flood?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}` +
    `&daily=river_discharge,river_discharge_max&forecast_days=5`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Flood API HTTP ${res.status}`);
    const data = await res.json();
    const dailyDischarge = data.daily?.river_discharge || [];
    const dailyMax = data.daily?.river_discharge_max || [];
    const current = dailyDischarge.find((v) => v != null);
    const peak = Math.max(...dailyMax.filter((v) => v != null), current || 0);

    const value = {
      currentM3s: current != null ? Number(current.toFixed(1)) : null,
      peakM3s: peak > 0 ? Number(peak.toFixed(1)) : null,
      trend:
        dailyDischarge.length >= 2 && dailyDischarge[1] != null && dailyDischarge[0] != null
          ? dailyDischarge[1] > dailyDischarge[0] * 1.08
            ? 'rising'
            : dailyDischarge[1] < dailyDischarge[0] * 0.92
            ? 'falling'
            : 'steady'
          : 'steady',
      live: current != null,
    };

    dischargeCache.set(key, { ts: Date.now(), value });
    return value;
  } catch {
    return { currentM3s: null, peakM3s: null, trend: 'steady', live: false };
  }
}

export async function fetchBatchDischarge(waterBodies) {
  const results = {};
  await Promise.all(
    waterBodies.map(async (wb) => {
      results[wb.id] = await fetchRiverDischarge(wb.lat, wb.lng);
    })
  );
  return results;
}
