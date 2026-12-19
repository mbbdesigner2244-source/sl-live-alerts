import React, { useEffect, useState } from 'react';
import { Hospital, Pill, MapPin, ExternalLink, Loader2, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { haversineKm } from '../../utils/geo';

function parseOpenStatus(hours) {
  if (!hours) return { label: 'Check Live', tone: 'bg-surface text-muted border-border' };
  if (hours.toLowerCase().includes('24/7')) {
    return { label: 'Open 24/7', tone: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' };
  }
  return { label: hours, tone: 'bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/25' };
}

export default function HealthFacilitiesTool() {
  const { coords, lang } = useApp();
  const [filter, setFilter] = useState('all'); // 'all' | 'hospital' | 'pharmacy'
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadNearby = async () => {
    setLoading(true);
    const radius = 8000;
    const query = `[out:json][timeout:12];(node["amenity"~"hospital|pharmacy"](around:${radius},${coords.lat},${coords.lng});way["amenity"~"hospital|pharmacy"](around:${radius},${coords.lat},${coords.lng}););out center 35;`;
    try {
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
      });
      if (!res.ok) throw new Error('Overpass failed');
      const data = await res.json();
      const parsed = (data.elements || [])
        .map((el) => {
          const lat = el.lat ?? el.center?.lat;
          const lng = el.lon ?? el.center?.lon;
          const name = el.tags?.name || el.tags?.['name:en'] || '';
          if (!lat || !lng || !name) return null;
          return {
            id: el.id,
            name,
            amenity: el.tags.amenity,
            operator: el.tags.operator || '',
            openingHours: el.tags.opening_hours || '',
            lat,
            lng,
            distanceKm: haversineKm(coords.lat, coords.lng, lat, lng),
          };
        })
        .filter(Boolean)
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 24);
      setPlaces(parsed);
    } catch {
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNearby();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coords.lat, coords.lng]);

  const filtered = places.filter((p) => filter === 'all' || p.amenity === filter);

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-surface border border-border p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-text flex items-center gap-2">
              <Hospital className="w-5 h-5 text-emerald-500" />
              <span>{lang === 'si' ? 'අවට රෝහල් සහ ෆාමසි' : 'Nearby Hospitals & Pharmacies'}</span>
            </h3>
            <p className="text-[11px] text-muted">
              OpenStreetMap Overpass • Google Maps 1-Tap Live Open/Close Check
            </p>
          </div>
          <button
            onClick={loadNearby}
            disabled={loading}
            className="p-2 rounded-xl bg-surface-elevated border border-border text-muted hover:text-primary"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="flex gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'hospital', label: '🏥 Hospitals' },
            { id: 'pharmacy', label: '💊 Pharmacies' },
          ].map((b) => (
            <button
              key={b.id}
              onClick={() => setFilter(b.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                filter === b.id
                  ? 'bg-primary text-primary-fg border-primary'
                  : 'bg-surface-elevated text-muted border-border'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="rounded-3xl bg-surface border border-border p-10 flex items-center justify-center gap-2 text-sm text-muted">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          <span>Finding nearby hospitals & pharmacies...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl bg-surface border border-border p-8 text-center text-xs text-muted">
          No facilities returned nearby — try refreshing or checking Google Maps directly.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((p) => {
            const openInfo = parseOpenStatus(p.openingHours);
            const gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${p.name} ${p.lat},${p.lng}`
            )}`;
            return (
              <div key={p.id} className="rounded-2xl bg-surface border border-border p-3.5 flex flex-col justify-between gap-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div
                      className={`p-2 rounded-xl shrink-0 ${
                        p.amenity === 'hospital' ? 'bg-danger/12 text-danger' : 'bg-emerald-500/12 text-emerald-500'
                      }`}
                    >
                      {p.amenity === 'hospital' ? <Hospital className="w-4 h-4" /> : <Pill className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-extrabold text-text truncate">{p.name}</div>
                      <div className="text-[11px] text-muted flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-primary" />
                        <span>{p.distanceKm.toFixed(1)} km</span>
                        {p.operator && <span>• {p.operator}</span>}
                      </div>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border shrink-0 max-w-[100px] truncate ${openInfo.tone}`}>
                    {openInfo.label}
                  </span>
                </div>

                <a
                  href={gmapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Google Maps Live Check & Directions</span>
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
