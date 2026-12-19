import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';

export default function EmergencyTicker({ alerts, onSelect }) {
  const { lang } = useApp();
  const urgent = (alerts || [])
    .filter((a) => a.severity === 'critical' || a.severity === 'high')
    .slice(0, 5);

  if (!urgent.length) return null;

  const loop = [...urgent, ...urgent];

  return (
    <div className="w-full max-w-full bg-danger/12 border-b border-danger/30 overflow-hidden">
      <div className="w-full max-w-7xl min-w-0 mx-auto flex items-center overflow-hidden">
        <div className="bg-danger text-white px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 shrink-0 z-10 shadow-md">
          <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
          <span>URGENT</span>
        </div>
        <div className="min-w-0 overflow-hidden whitespace-nowrap flex-1 py-1.5">
          <div className="inline-flex items-center gap-8 animate-marquee hover:[animation-play-state:paused]">
            {loop.map((alert, idx) => (
              <button
                key={`${alert.id}-${idx}`}
                onClick={() => onSelect?.(alert)}
                className="text-xs font-semibold text-text hover:text-primary transition-colors inline-flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-danger" />
                <span>{pickText(alert.title, lang)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
