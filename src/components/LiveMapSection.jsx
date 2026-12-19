import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Map as MapIcon,
  CarFront,
  CloudRainWind,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { computeFloodImpact } from '../utils/geo';

// Custom Midnight / Neon Dark Google Maps JSON Style
const GOOGLE_DARK_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#091224' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#060b14' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#7c93b8' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#38bdf8' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#172540' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#0c1527' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#1e3a5f' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#0ea5e9' }, { weight: 0.4 }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#031326' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#22d3ee' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#0a221c' }] },
  { featureType: 'transit', stylers: [{ visibility: 'simplified' }] },
];

function LeafletInteractiveMap({ waterList, alerts, nearestThree, showWater, showAlerts, showNearest, isDark, coords, lang, t }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const tileRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [7.8731, 80.7718],
      zoom: 7,
      zoomControl: true,
    });
    mapRef.current = map;
    layerGroupRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Free OpenStreetMap tiles (dark CSS filter in dark themes — zero API key watermarks)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileRef.current) map.removeLayer(tileRef.current);
    tileRef.current = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
      className: isDark ? 'osm-dark-tiles' : '',
    }).addTo(map);
  }, [isDark]);

  // Draw markers & overlays
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    // User location marker
    L.circleMarker([coords.lat, coords.lng], {
      radius: 8,
      fillColor: '#38bdf8',
      color: '#ffffff',
      weight: 3,
      opacity: 1,
      fillOpacity: 1,
    })
      .bindPopup(`<b>${t.location.title}</b><br/>${coords.lat.toFixed(3)}°N, ${coords.lng.toFixed(3)}°E`)
      .addTo(group);

    // Nearest 3 dashed lines
    if (showNearest && nearestThree?.length) {
      nearestThree.forEach((wb) => {
        L.polyline(
          [
            [coords.lat, coords.lng],
            [wb.lat, wb.lng],
          ],
          { color: '#38bdf8', weight: 2, dashArray: '6 6', opacity: 0.85 }
        ).addTo(group);
      });
    }

    // Water bodies (color-coded by risk)
    if (showWater && waterList?.length) {
      waterList.forEach((wb) => {
        const impact = computeFloodImpact({
          levelPct: wb.levelPct,
          spillStatus: wb.spillStatus,
          dischargeM3s: wb.dischargeM3s,
          normalFlowM3s: wb.normalFlowM3s,
          distanceKm: wb.distanceKm ?? 50,
        });
        const color =
          impact === 'critical' ? '#ef4444' : impact === 'watch' ? '#f59e0b' : '#22c55e';
        const gateLabel =
          wb.spillStatus === 'open'
            ? t.water.gatesOpen
            : wb.spillStatus === 'partial'
            ? t.water.gatesPartial
            : t.water.gatesClosed;

        L.circleMarker([wb.lat, wb.lng], {
          radius: wb.type === 'river' ? 6 : 7.5,
          fillColor: color,
          color: '#ffffff',
          weight: 1.5,
          fillOpacity: 0.9,
        })
          .bindPopup(
            `<div style="min-width:170px">
              <div style="font-weight:800;font-size:13px;margin-bottom:4px">${pickText(wb.name, lang)}</div>
              <div style="font-size:11px;line-height:1.6">
                ${t.water.waterLevel}: <b>${wb.levelPct}%</b><br/>
                ${t.water.spillGates}: <b>${gateLabel}</b><br/>
                ${t.water.riverDischarge}: <b>${wb.dischargeM3s ?? wb.normalFlowM3s} m³/s</b>
              </div>
            </div>`
          )
          .addTo(group);
      });
    }

    // Alert pins
    if (showAlerts && alerts?.length) {
      alerts.forEach((al) => {
        if (!al.lat || !al.lng) return;
        const color =
          al.severity === 'critical'
            ? '#ef4444'
            : al.severity === 'high'
            ? '#f97316'
            : '#6366f1';
        L.circleMarker([al.lat, al.lng], {
          radius: 10,
          fillColor: color,
          color: '#ffffff',
          weight: 2,
          fillOpacity: 0.78,
        })
          .bindPopup(
            `<div style="min-width:190px">
              <div style="font-weight:800;color:${color};font-size:10px;text-transform:uppercase">${t.severity[al.severity] || al.severity}</div>
              <div style="font-weight:800;font-size:12px;margin:2px 0">${pickText(al.title, lang)}</div>
              <div style="font-size:11px;opacity:0.85">${pickText(al.summary, lang).slice(0, 120)}...</div>
            </div>`
          )
          .addTo(group);
      });
    }
  }, [waterList, alerts, nearestThree, showWater, showAlerts, showNearest, coords, lang, t]);

  return <div ref={containerRef} className="w-full h-[460px] sm:h-[520px] rounded-2xl overflow-hidden" />;
}

function GoogleTrafficMap({ apiKey, isDark, coords }) {
  const ref = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!apiKey || !ref.current) return;

    const initMap = () => {
      if (!window.google?.maps || !ref.current) return;
      const map = new window.google.maps.Map(ref.current, {
        center: { lat: coords.lat || 6.9271, lng: coords.lng || 79.8612 },
        zoom: 11,
        styles: isDark ? GOOGLE_DARK_STYLE : [],
        mapTypeControl: true,
        streetViewControl: false,
      });
      const trafficLayer = new window.google.maps.TrafficLayer();
      trafficLayer.setMap(map);
    };

    if (window.google?.maps) {
      initMap();
      return;
    }

    const existing = document.getElementById('gmaps-script');
    if (existing) {
      existing.addEventListener('load', initMap);
      return;
    }

    const script = document.createElement('script');
    script.id = 'gmaps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
    script.async = true;
    script.defer = true;
    script.onload = initMap;
    script.onerror = () => setFailed(true);
    document.head.appendChild(script);
  }, [apiKey, isDark, coords.lat, coords.lng]);

  if (failed) {
    return (
      <div className="h-[460px] rounded-2xl bg-surface-elevated border border-border flex items-center justify-center p-6 text-center text-sm text-muted">
        Google Maps failed to load. Check your API key restrictions or use Leaflet Map mode.
      </div>
    );
  }

  return <div ref={ref} className="w-full h-[460px] sm:h-[520px] rounded-2xl overflow-hidden" />;
}

export default function LiveMapSection({ waterList, alerts, nearestThree }) {
  const { t, lang, isDark, coords } = useApp();
  const googleKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  const [mode, setMode] = useState(googleKey ? 'traffic' : 'leaflet');
  const [showWater, setShowWater] = useState(true);
  const [showAlerts, setShowAlerts] = useState(true);
  const [showNearest, setShowNearest] = useState(true);
  const [windyOverlay, setWindyOverlay] = useState('rain');

  const windyUrl =
    `https://embed.windy.com/embed2.html?lat=7.8731&lon=80.7718&detailLat=${coords.lat.toFixed(2)}` +
    `&detailLon=${coords.lng.toFixed(2)}&width=100%25&height=520&zoom=7&level=surface&overlay=${windyOverlay}` +
    `&product=ecmwf&menu=&message=true&marker=true&calendar=now&pressure=&type=map&location=coordinates&detail=&metricWind=km%2Fh&metricTemp=%C2%B0C`;

  return (
    <section className="space-y-4">
      <div className="card-border rounded-2xl bg-surface border border-border p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base sm:text-lg font-extrabold text-text flex items-center gap-2">
            <MapIcon className="w-5 h-5 text-primary" />
            {t.map.title}
          </h2>

          {/* Map Mode Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'leaflet', label: t.map.modeLeaflet, icon: Layers },
              { id: 'traffic', label: t.map.modeTraffic, icon: CarFront },
              { id: 'windy', label: t.map.modeWindy, icon: CloudRainWind },
            ].map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setMode(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    active
                      ? 'bg-primary text-primary-fg border-primary'
                      : 'bg-surface-elevated text-muted border-border hover:text-text'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Fallback notice if Google Traffic mode opened without API key */}
        {mode === 'traffic' && !googleKey && (
          <div className="flex items-start gap-2 rounded-xl bg-warning/10 border border-warning/35 px-3 py-2 text-xs text-warning">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{t.map.noGoogleKey}</span>
          </div>
        )}

        {/* Layer toggles for Leaflet */}
        {(mode === 'leaflet' || (mode === 'traffic' && !googleKey)) && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-elevated border border-border cursor-pointer">
              <input type="checkbox" checked={showWater} onChange={(e) => setShowWater(e.target.checked)} className="accent-primary" />
              <span>{t.map.showWater}</span>
            </label>
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-elevated border border-border cursor-pointer">
              <input type="checkbox" checked={showAlerts} onChange={(e) => setShowAlerts(e.target.checked)} className="accent-primary" />
              <span>{t.map.showAlerts}</span>
            </label>
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-elevated border border-border cursor-pointer">
              <input type="checkbox" checked={showNearest} onChange={(e) => setShowNearest(e.target.checked)} className="accent-primary" />
              <span>{t.map.showNearest}</span>
            </label>

            <div className="flex items-center gap-3 ml-auto text-muted">
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-success" /> Normal</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-warning" /> Watch</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-danger" /> Risk</span>
            </div>
          </div>
        )}

        {/* Overlay switcher for Windy Radar */}
        {mode === 'windy' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'rain', label: t.map.windyRain },
              { id: 'wind', label: t.map.windyWind },
              { id: 'thunder', label: t.map.windyThunder },
              { id: 'clouds', label: t.map.windyClouds },
            ].map((ov) => (
              <button
                key={ov.id}
                onClick={() => setWindyOverlay(ov.id)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                  windyOverlay === ov.id
                    ? 'bg-info text-white border-info'
                    : 'bg-surface-elevated text-muted border-border hover:text-text'
                }`}
              >
                {ov.label}
              </button>
            ))}
          </div>
        )}

        {/* Map Canvas */}
        <div className="rounded-2xl overflow-hidden border border-border">
          {mode === 'windy' ? (
            <iframe
              title="Windy Live Rain and Wind Radar Sri Lanka"
              src={windyUrl}
              className="w-full h-[460px] sm:h-[520px] border-0 bg-bg"
              loading="lazy"
            />
          ) : mode === 'traffic' && googleKey ? (
            <GoogleTrafficMap apiKey={googleKey} isDark={isDark} coords={coords} />
          ) : (
            <LeafletInteractiveMap
              waterList={waterList}
              alerts={alerts}
              nearestThree={nearestThree}
              showWater={showWater}
              showAlerts={showAlerts}
              showNearest={showNearest}
              isDark={isDark}
              coords={coords}
              lang={lang}
              t={t}
            />
          )}
        </div>

        {/* Always-Visible Map Color Legend */}
        <div className="rounded-2xl bg-surface-elevated border border-border/80 p-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-semibold text-muted">
          <span className="font-extrabold text-text uppercase tracking-wider text-[10px]">
            {lang === 'si' ? 'වර්ණ විස්තරය:' : lang === 'ta' ? 'நிற விளக்கம்:' : 'Map Color Legend:'}
          </span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> {lang === 'si' ? 'සාමාන්‍ය ජල මට්ටම' : 'Normal Water'}</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> {lang === 'si' ? 'අවධානයෙන් / වාන්' : 'Watch / Spill'}</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> {lang === 'si' ? 'ගංවතුර / අධි අවදානම්' : 'Flood / Critical'}</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> {lang === 'si' ? 'සාමාන්‍ය Alert' : 'General Alert'}</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-400 ring-2 ring-white/50" /> {lang === 'si' ? 'ඔබේ GPS ස්ථානය' : 'Your GPS'}</span>
        </div>
      </div>
    </section>
  );
}
