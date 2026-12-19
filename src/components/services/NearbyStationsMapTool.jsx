import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Fuel, Zap, Loader2, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';

function classifyStation(tags = {}) {
  if (tags.amenity === 'charging_station') {
    return { kind: 'ev', label: 'EV Charging', color: '#10b981' };
  }
  const brand = `${tags.brand || ''} ${tags.name || ''} ${tags.operator || ''}`.toLowerCase();
  if (brand.includes('ceypetco') || brand.includes('cpc')) {
    return { kind: 'ceypetco', label: 'CEYPETCO', color: '#ef4444' };
  }
  if (brand.includes('ioc') || brand.includes('lioc')) {
    return { kind: 'lioc', label: 'LIOC', color: '#0284c7' };
  }
  if (brand.includes('sinopec')) {
    return { kind: 'sinopec', label: 'Sinopec', color: '#f59e0b' };
  }
  return { kind: 'other', label: 'Fuel Station', color: '#64748b' };
}

export default function NearbyStationsMapTool() {
  const { coords, isDark, lang } = useApp();
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const tileRef = useRef(null);

  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all' | 'fuel' | 'ev'

  const loadStations = async () => {
    setLoading(true);
    const radius = 12000;
    const query = `[out:json][timeout:12];(node["amenity"~"fuel|charging_station"](around:${radius},${coords.lat},${coords.lng});way["amenity"~"fuel|charging_station"](around:${radius},${coords.lat},${coords.lng}););out center 50;`;
    try {
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
      });
      if (!res.ok) throw new Error('Overpass failed');
      const data = await res.json();
      const rows = (data.elements || [])
        .map((el) => {
          const lat = el.lat ?? el.center?.lat;
          const lng = el.lon ?? el.center?.lon;
          if (!lat || !lng) return null;
          const meta = classifyStation(el.tags);
          return {
            id: el.id,
            name: el.tags?.name || el.tags?.brand || meta.label,
            lat,
            lng,
            ...meta,
          };
        })
        .filter(Boolean);
      setStations(rows);
    } catch {
      setStations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coords.lat, coords.lng]);

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;
    const map = L.map(mapElRef.current, { center: [coords.lat, coords.lng], zoom: 12 });
    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [coords.lat, coords.lng]);

  useEffect(() => {
    if (!mapRef.current) return;
    if (tileRef.current) mapRef.current.removeLayer(tileRef.current);
    tileRef.current = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      className: isDark ? 'osm-dark-tiles' : '',
    }).addTo(mapRef.current);
  }, [isDark]);

  useEffect(() => {
    const group = layerRef.current;
    if (!group) return;
    group.clearLayers();

    L.circleMarker([coords.lat, coords.lng], {
      radius: 8,
      fillColor: '#38bdf8',
      color: '#ffffff',
      weight: 3,
      fillOpacity: 1,
    })
      .bindPopup('<b>Your GPS Location</b>')
      .addTo(group);

    stations
      .filter((s) => filter === 'all' || (filter === 'ev' ? s.kind === 'ev' : s.kind !== 'ev'))
      .forEach((s) => {
        const gmaps = `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;
        L.circleMarker([s.lat, s.lng], {
          radius: 8,
          fillColor: s.color,
          color: '#ffffff',
          weight: 2,
          fillOpacity: 0.92,
        })
          .bindPopup(
            `<div style="min-width:150px">
              <div style="font-weight:800;font-size:12px;color:${s.color}">${s.label}</div>
              <div style="font-weight:700;font-size:12px;margin:2px 0">${s.name}</div>
              <a href="${gmaps}" target="_blank" style="color:#0284c7;font-size:11px;font-weight:700">Open Directions →</a>
            </div>`
          )
          .addTo(group);
      });
  }, [stations, filter, coords]);

  return (
    <div className="rounded-3xl bg-surface border border-border p-4 space-y-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-text flex items-center gap-2">
            <Fuel className="w-5 h-5 text-primary" />
            <span>{lang === 'si' ? 'EV Charging & ඉන්ධන පිරවුම්හල් සිතියම' : 'EV Charging & Fuel Stations Map'}</span>
          </h3>
          <p className="text-[11px] text-muted">
            {stations.length} stations found nearby via OpenStreetMap Overpass
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'fuel', label: 'Fuel', icon: Fuel },
            { id: 'ev', label: 'EV', icon: Zap },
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
          <button onClick={loadStations} className="p-2 rounded-xl bg-surface-elevated border border-border">
            {loading ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <RefreshCw className="w-4 h-4 text-muted" />}
          </button>
        </div>
      </div>

      <div ref={mapElRef} className="w-full h-[420px] rounded-2xl overflow-hidden border border-border" />

      {/* Explicit Color Legend */}
      <div className="rounded-2xl bg-surface-elevated border border-border/80 p-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-semibold text-muted">
        <span className="font-extrabold text-text text-[10px] uppercase">Color Legend:</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> EV Charging</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> CEYPETCO</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-600" /> LIOC</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Sinopec</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-500" /> Other Fuel</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Your GPS</span>
      </div>
    </div>
  );
}
