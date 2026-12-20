import React from 'react';
import { MapPin, LocateFixed, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SRI_LANKA_DISTRICTS } from '../data/sriLankaDistricts';
import { pickText } from '../i18n/translations';
import { ButtonSnowCap } from './SnowCap';

export default function LocationBar({ lastUpdated }) {
  const { lang, t, districtId, selectDistrict, coords, localityName, gpsStatus, detectGps } = useApp();

  return (
    <div className="w-full max-w-7xl min-w-0 mx-auto px-3 sm:px-6 pt-3">
      <div className="card-border rounded-2xl bg-surface border border-border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
            <MapPin className="w-4 h-4" />
            <span>{t.location.title}:</span>
          </div>

          <select
            value={districtId}
            onChange={(e) => selectDistrict(e.target.value)}
            aria-label={t.location.selectDistrict}
            className="bg-surface-elevated border border-border rounded-xl px-3 py-1.5 text-xs font-semibold text-text focus:outline-none focus:border-primary"
          >
            {SRI_LANKA_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {pickText(d.name, lang)}
              </option>
            ))}
          </select>

          <button
            onClick={detectGps}
            disabled={gpsStatus === 'loading'}
            className={`snow-cap-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              gpsStatus === 'active'
                ? 'bg-success/15 text-success border-success/40'
                : 'bg-surface-elevated text-text border-border hover:border-primary hover:text-primary'
            }`}
          >
            <ButtonSnowCap />
            {gpsStatus === 'loading' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5" />
            )}
            <span>
              {gpsStatus === 'loading'
                ? t.location.detecting
                : gpsStatus === 'active'
                ? t.location.gpsActive
                : t.location.useGps}
            </span>
          </button>

          {gpsStatus === 'denied' && (
            <span className="text-[11px] text-warning font-medium">{t.location.gpsDenied}</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted font-mono">
          {localityName && (
            <span className="font-sans font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
              📍 {localityName}
            </span>
          )}
          <span>
            {coords.lat.toFixed(3)}°N, {coords.lng.toFixed(3)}°E
          </span>
          {lastUpdated && (
            <span className="hidden md:inline font-sans">
              • {t.lastUpdated}:{' '}
              {new Date(lastUpdated).toLocaleTimeString(lang === 'si' ? 'si-LK' : 'en-GB', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
