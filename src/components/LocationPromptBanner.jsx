import React from 'react';
import { MapPin, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ButtonSnowCap } from './SnowCap';

export default function LocationPromptBanner() {
  const { showLocationPrompt, detectGps, dismissLocationPrompt, t } = useApp();
  if (!showLocationPrompt) return null;

  return (
    <div className="w-full max-w-6xl min-w-0 mx-auto px-3.5 sm:px-6 pt-3">
      <div className="rounded-2xl bg-primary/10 border border-primary/25 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
          <div className="p-1.5 rounded-xl bg-primary/15 text-primary shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <p className="text-xs sm:text-sm font-medium text-text leading-relaxed">
            {t.location.promptBanner}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0">
          <button
            onClick={detectGps}
            className="snow-cap-btn flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-primary text-primary-fg text-xs font-bold hover:opacity-90 transition-opacity"
          >
            <ButtonSnowCap />
            {t.location.enableBtn}
          </button>
          <button
            onClick={dismissLocationPrompt}
            aria-label={t.notifications.dismiss}
            className="p-2 rounded-xl text-muted hover:text-text hover:bg-surface-elevated transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
