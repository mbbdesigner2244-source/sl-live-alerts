import React from 'react';
import { MapPin, LocateFixed, Loader2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SRI_LANKA_DISTRICTS } from '../data/sriLankaDistricts';
import { pickText } from '../i18n/translations';

export default function LocationPickerModal({ open, onClose }) {
  const { lang, t, districtId, selectDistrict, coords, localityName, gpsStatus, detectGps } = useApp();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[95] bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-surface border border-border shadow-2xl p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-text">{t.location.title}</h3>
              <p className="text-[11px] text-muted font-mono">
                {coords.lat.toFixed(3)}°N, {coords.lng.toFixed(3)}°E
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-xl bg-surface-elevated border border-border text-muted hover:text-text"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {localityName && (
          <div className="rounded-2xl bg-primary/10 border border-primary/20 px-3 py-2 text-xs font-bold text-primary">
            📍 {localityName}
          </div>
        )}

        <div className="space-y-1.5">
          <label className="block text-[11px] font-bold text-muted">
            {t.location.selectDistrict}
          </label>
          <select
            value={districtId}
            onChange={(e) => selectDistrict(e.target.value)}
            className="w-full bg-surface-elevated border border-border rounded-2xl px-3 py-2.5 text-xs font-semibold text-text focus:outline-none focus:border-primary"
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
          className="w-full py-2.5 rounded-2xl bg-primary text-primary-fg text-xs font-extrabold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] transition-all"
        >
          {gpsStatus === 'loading' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <LocateFixed className="w-4 h-4" />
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
          <p className="text-[11px] text-warning font-medium text-center">{t.location.gpsDenied}</p>
        )}
      </div>
    </div>
  );
}
