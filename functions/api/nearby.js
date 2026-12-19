// Cloudflare Pages Function: /api/nearby?lat=...&lon=...&type=fuel|ev|stations|health|hospital|pharmacy
// Searches 15,000m (15km) radius across 2 Overpass API servers with major-city Sri Lanka fallback.

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const SL_FALLBACK_PLACES = [
  // Fuel & EV
  { id: 'fb-f1', amenity: 'fuel', brand: 'CEYPETCO', name: 'CEYPETCO Filling Station — Colombo Fort', lat: 6.9344, lng: 79.8428, openingHours: '24/7' },
  { id: 'fb-f2', amenity: 'fuel', brand: 'LIOC', name: 'Lanka IOC Station — Galle Road, Colombo', lat: 6.9061, lng: 79.8530, openingHours: '06:00-22:00' },
  { id: 'fb-f3', amenity: 'fuel', brand: 'Sinopec', name: 'Sinopec Filling Station — Rajagiriya', lat: 6.9094, lng: 79.8950, openingHours: '24/7' },
  { id: 'fb-e1', amenity: 'charging_station', brand: 'EV', name: 'chargeNET EV Station — Colombo 07', lat: 6.9147, lng: 79.8658, openingHours: '24/7' },
  { id: 'fb-f4', amenity: 'fuel', brand: 'CEYPETCO', name: 'CEYPETCO Station — Anuradhapura New Town', lat: 8.3114, lng: 80.4037, openingHours: '24/7' },
  { id: 'fb-f5', amenity: 'fuel', brand: 'LIOC', name: 'Lanka IOC — Maithripala Senanayake Mw, Anuradhapura', lat: 8.3220, lng: 80.4105, openingHours: '06:00-22:00' },
  { id: 'fb-e2', amenity: 'charging_station', brand: 'EV', name: 'EV Charging Point — Anuradhapura', lat: 8.3160, lng: 80.4090, openingHours: '24/7' },
  { id: 'fb-f6', amenity: 'fuel', brand: 'CEYPETCO', name: 'CEYPETCO — Kandy City Center', lat: 7.2906, lng: 80.6337, openingHours: '24/7' },
  { id: 'fb-f7', amenity: 'fuel', brand: 'Sinopec', name: 'Sinopec Station — Galle Main Road', lat: 6.0535, lng: 80.2210, openingHours: '06:00-22:00' },
  { id: 'fb-f8', amenity: 'fuel', brand: 'CEYPETCO', name: 'CEYPETCO — Kurunegala Town', lat: 7.4863, lng: 80.3647, openingHours: '24/7' },
  { id: 'fb-f9', amenity: 'fuel', brand: 'LIOC', name: 'Lanka IOC — Jaffna Hospital Road', lat: 9.6615, lng: 80.0255, openingHours: '06:00-21:00' },

  // Hospitals & Pharmacies
  { id: 'fb-h1', amenity: 'hospital', name: 'National Hospital of Sri Lanka (Colombo)', operator: 'Government', lat: 6.9189, lng: 79.8686, openingHours: '24/7' },
  { id: 'fb-h2', amenity: 'hospital', name: 'Teaching Hospital Anuradhapura', operator: 'Government', lat: 8.3210, lng: 80.4140, openingHours: '24/7' },
  { id: 'fb-h3', amenity: 'hospital', name: 'National Hospital Kandy', operator: 'Government', lat: 7.2856, lng: 80.6317, openingHours: '24/7' },
  { id: 'fb-h4', amenity: 'hospital', name: 'Teaching Hospital Karapitiya (Galle)', operator: 'Government', lat: 6.0672, lng: 80.2267, openingHours: '24/7' },
  { id: 'fb-h5', amenity: 'hospital', name: 'Teaching Hospital Kurunegala', operator: 'Government', lat: 7.4892, lng: 80.3596, openingHours: '24/7' },
  { id: 'fb-h6', amenity: 'hospital', name: 'Teaching Hospital Jaffna', operator: 'Government', lat: 9.6669, lng: 80.0156, openingHours: '24/7' },
  { id: 'fb-p1', amenity: 'pharmacy', name: 'Osu Sala (SPC) — Colombo Town Hall', operator: 'State Pharma', lat: 6.9165, lng: 79.8645, openingHours: '24/7' },
  { id: 'fb-p2', amenity: 'pharmacy', name: 'Osu Sala (SPC) — Anuradhapura', operator: 'State Pharma', lat: 8.3180, lng: 80.4110, openingHours: '08:00-21:00' },
  { id: 'fb-p3', amenity: 'pharmacy', name: 'Osu Sala (SPC) — Kandy', operator: 'State Pharma', lat: 7.2915, lng: 80.6350, openingHours: '08:00-22:00' },
  { id: 'fb-p4', amenity: 'pharmacy', name: 'Osu Sala (SPC) — Galle', operator: 'State Pharma', lat: 6.0400, lng: 80.2170, openingHours: '08:00-21:00' },
];

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

async function queryOverpass(query) {
  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'SLLiveAlerts/1.0 (CloudflarePages)',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data?.elements) && data.elements.length > 0) {
        return data.elements;
      }
    } catch {
      // try second Overpass server
    } finally {
      clearTimeout(timer);
    }
  }
  return [];
}

export async function onRequestGet(context) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=300',
  };

  const url = new URL(context.request.url);
  const lat = parseFloat(url.searchParams.get('lat')) || 6.9271;
  const lon = parseFloat(url.searchParams.get('lon')) || 79.8612;
  const type = url.searchParams.get('type') || 'stations';
  const radius = 15000;

  let regex = 'fuel|charging_station';
  let allowed = ['fuel', 'charging_station'];
  if (type === 'health') {
    regex = 'hospital|pharmacy';
    allowed = ['hospital', 'pharmacy'];
  } else if (type === 'fuel') {
    regex = 'fuel';
    allowed = ['fuel'];
  } else if (type === 'ev') {
    regex = 'charging_station';
    allowed = ['charging_station'];
  } else if (type === 'hospital') {
    regex = 'hospital';
    allowed = ['hospital'];
  } else if (type === 'pharmacy') {
    regex = 'pharmacy';
    allowed = ['pharmacy'];
  }

  const query = `[out:json][timeout:10];(node["amenity"~"${regex}"](around:${radius},${lat},${lon});way["amenity"~"${regex}"](around:${radius},${lat},${lon}););out center 50;`;

  const elements = await queryOverpass(query);
  let places = elements
    .map((el) => {
      const pLat = el.lat ?? el.center?.lat;
      const pLng = el.lon ?? el.center?.lon;
      if (!pLat || !pLng) return null;
      return {
        id: el.id,
        amenity: el.tags?.amenity || allowed[0],
        name: el.tags?.name || el.tags?.['name:en'] || el.tags?.brand || el.tags?.amenity || 'Station',
        brand: el.tags?.brand || '',
        operator: el.tags?.operator || '',
        openingHours: el.tags?.opening_hours || '',
        lat: pLat,
        lng: pLng,
        distanceKm: Number(haversineKm(lat, lon, pLat, pLng).toFixed(1)),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 40);

  let source = 'overpass';

  // Guaranteed non-empty Sri Lanka fallback if Overpass timed out or returned 0
  if (places.length === 0) {
    source = 'fallback';
    places = SL_FALLBACK_PLACES.filter((p) => allowed.includes(p.amenity))
      .map((p) => ({
        ...p,
        distanceKm: Number(haversineKm(lat, lon, p.lat, p.lng).toFixed(1)),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }

  return new Response(
    JSON.stringify({ source, count: places.length, places }),
    { status: 200, headers }
  );
}
