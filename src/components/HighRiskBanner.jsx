import React, { useState } from 'react';
import { AlertTriangle, ChevronRight, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';

export default function HighRiskBanner({ alert }) {
  const { lang, t, setReaderItem } = useApp();
  const [dismissedId, setDismissedId] = useState(null);

  if (!alert || dismissedId === alert.id) return null;

  return (
    <div className="w-full max-w-6xl min-w-0 mx-auto px-3.5 sm:px-6 pt-3">
      <div className="rounded-2xl bg-danger/10 border border-danger/30 px-3.5 py-2.5 flex items-center justify-between gap-3">
        <button
          onClick={() => setReaderItem({ type: 'alert', data: alert })}
          className="flex items-center gap-2.5 min-w-0 flex-1 text-left group"
        >
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-danger opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-danger" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-danger uppercase tracking-wider">
              <AlertTriangle className="w-3 h-3" />
              <span>{t.notifications.highRiskTitle}</span>
            </div>
            <p className="text-xs sm:text-sm font-bold text-text truncate group-hover:text-primary transition-colors">
              {pickText(alert.title, lang)}
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-muted shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </button>

        <button
          onClick={() => setDismissedId(alert.id)}
          aria-label={t.notifications.dismiss}
          className="p-1.5 rounded-xl text-muted hover:text-text hover:bg-surface-elevated shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
