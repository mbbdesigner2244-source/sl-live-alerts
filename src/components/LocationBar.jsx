import React from 'react';
import { MapPin, LocateFixed, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SRI_LANKA_DISTRICTS } from '../data/sriLankaDistricts';
import { pickText } from '../i18n/translations';

export default function LocationBar({ lastUpdated }) {
  const { lang, t, districtId, selectDistrict, coords, localityName, gpsStatus, detectGps } = useApp();

  return (
    <>
      {/* 100% Solid Opaque Single-Row Sticky Location Bar (Zero Reflow) */}
      <div
        className="sticky-gpu-bar sticky z-30 -mx-3.5 sm:-mx-6 px-3.5 sm:px-6 py-2 bg-white dark:bg-[#060b14] border-b border-border"
        style={{ top: 'var(--sl-header-h, 148px)' }}
      >
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <MapPin className="w-4 h-4 text-primary shrink-0" />
            <select
              value={districtId}
              onChange={(e) => selectDistrict(e.target.value)}
              aria-label={t.location.selectDistrict}
              className="min-w-0 max-w-full bg-surface-elevated border border-border rounded-xl px-2.5 py-1.5 text-xs sm:text-sm font-bold text-text focus:outline-none focus:border-primary"
            >
              {SRI_LANKA_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {pickText(d.name, lang)}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={detectGps}
            disabled={gpsStatus === 'loading'}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border active:scale-95 ${
              gpsStatus === 'active'
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                : 'bg-primary text-primary-fg border-primary'
            }`}
          >
            {gpsStatus === 'loading' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {gpsStatus === 'loading'
                ? '...'
                : gpsStatus === 'active'
                ? 'GPS ✓'
                : 'GPS'}
            </span>
          </button>
        </div>
      </div>

      {/* Detailed Locality Address & Coordinates (normal scroll flow — glides smoothly under sticky bar) */}
      {(localityName || gpsStatus === 'denied' || coords?.lat) && (
        <div className="rounded-2xl bg-surface border border-border px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {localityName && (
              <span className="font-bold text-primary truncate">📍 {localityName}</span>
            )}
            {gpsStatus === 'denied' && (
              <span className="text-amber-600 dark:text-amber-400 font-semibold">{t.location.gpsDenied}</span>
            )}
          </div>
          <div className="flex items-center gap-2 font-mono shrink-0">
            <span>
              {coords.lat.toFixed(3)}°N, {coords.lng.toFixed(3)}°E
            </span>
            {lastUpdated && (
              <span className="hidden sm:inline font-sans">
                •{' '}
                {new Date(lastUpdated).toLocaleTimeString(lang === 'si' ? 'si-LK' : 'en-GB', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            )}
          </div>
        </div>
      )}
    </>
  );
}
