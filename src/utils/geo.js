// Haversine distance in kilometers between two GPS coordinates
export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Return N nearest water bodies with distanceKm attached
export function getNearestWaterBodies(userLat, userLng, waterBodies, count = 3) {
  return [...waterBodies]
    .map((wb) => ({
      ...wb,
      distanceKm: haversineKm(userLat, userLng, wb.lat, wb.lng),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, count);
}

// Compute flood impact level ('normal' | 'watch' | 'critical')
export function computeFloodImpact({ levelPct = 50, spillStatus = 'closed', dischargeM3s = null, normalFlowM3s = 25, distanceKm = 20 }) {
  const flowRatio = dischargeM3s != null && normalFlowM3s > 0 ? dischargeM3s / normalFlowM3s : 1;

  if (
    levelPct >= 90 ||
    (spillStatus === 'open' && distanceKm <= 35) ||
    flowRatio >= 2.2
  ) {
    return 'critical';
  }
  if (
    levelPct >= 75 ||
    spillStatus === 'open' ||
    spillStatus === 'partial' ||
    flowRatio >= 1.45
  ) {
    return 'watch';
  }
  return 'normal';
}

// Find nearest district ID from coordinates
export function findNearestDistrict(lat, lng, districts) {
  let best = districts[0];
  let bestDist = Infinity;
  for (const d of districts) {
    const dist = haversineKm(lat, lng, d.lat, d.lng);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best;
}

// Friendly trilingual relative time string
export function formatTimeAgo(isoString, lang = 'si') {
  if (!isoString) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  const min = Math.floor(diffSec / 60);
  const hr = Math.floor(min / 60);
  const day = Math.floor(hr / 24);

  if (lang === 'si') {
    if (min < 1) return 'දැන්';
    if (min < 60) return `විනාඩි ${min}කට පෙර`;
    if (hr < 24) return `පැය ${hr}කට පෙර`;
    return `දින ${day}කට පෙර`;
  }
  if (lang === 'ta') {
    if (min < 1) return 'இப்போது';
    if (min < 60) return `${min} நிமிடம் முன்`;
    if (hr < 24) return `${hr} மணிநேரம் முன்`;
    return `${day} நாள் முன்`;
  }
  if (min < 1) return 'Just now';
  if (min < 60) return `${min}m ago`;
  if (hr < 24) return `${hr}h ago`;
  return `${day}d ago`;
}
