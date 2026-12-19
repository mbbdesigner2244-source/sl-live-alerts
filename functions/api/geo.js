// Cloudflare Pages Function: /api/geo?lat=...&lon=...
// Pinpoint Street / Village / District reverse geocoding via OpenStreetMap Nominatim
// with proper User-Agent header and BigDataCloud fallback.

export async function onRequestGet(context) {
  const { request } = context;
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=300',
  };

  const url = new URL(request.url);
  const lat = parseFloat(url.searchParams.get('lat'));
  const lon = parseFloat(url.searchParams.get('lon'));

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return new Response(JSON.stringify({ error: 'Invalid lat/lon' }), { status: 400, headers });
  }

  // Primary: OpenStreetMap Nominatim (zoom=18 for street/village accuracy)
  try {
    const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`;
    const res = await fetch(nomUrl, {
      headers: {
        'User-Agent': 'SLLiveAlerts/1.0 (https://sl-live-alerts.pages.dev)',
        'Accept-Language': 'en',
      },
    });
    if (res.ok) {
      const data = await res.json();
      const addr = data?.address || {};
      const road = addr.road || addr.neighbourhood || '';
      const area = addr.village || addr.suburb || addr.hamlet || addr.town || addr.city || '';
      const district = (addr.state_district || addr.county || '').replace(/\s*District$/i, '').trim();

      let label = '';
      if (road && area && road.toLowerCase() !== area.toLowerCase()) {
        label = `${road}, ${area}`;
      } else {
        label = area || road || '';
      }
      if (district && !label.toLowerCase().includes(district.toLowerCase())) {
        label = label ? `${label} (${district})` : district;
      }

      if (label) {
        return new Response(
          JSON.stringify({ label, road, area, district, source: 'nominatim' }),
          { status: 200, headers }
        );
      }
    }
  } catch {
    // fall through to BigDataCloud
  }

  // Fallback: BigDataCloud
  try {
    const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(5)}&longitude=${lon.toFixed(5)}&localityLanguage=en`;
    const res = await fetch(bdcUrl);
    if (res.ok) {
      const data = await res.json();
      const area = data?.locality || data?.city || '';
      const district = (data?.principalSubdivision || '').replace(/\s*Province$/i, '').trim();
      const label = area && district ? `${area} (${district})` : area || district || '';
      return new Response(
        JSON.stringify({ label, road: '', area, district, source: 'bigdatacloud' }),
        { status: 200, headers }
      );
    }
  } catch {
    // ignore
  }

  return new Response(
    JSON.stringify({ label: '', road: '', area: '', district: '', source: 'none' }),
    { status: 200, headers }
  );
}
