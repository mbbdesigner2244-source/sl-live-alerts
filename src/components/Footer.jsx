import React from 'react';
import { Download, Check, WifiOff, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Footer({ lastUpdated }) {
  const { t, isInstalled, triggerInstall } = useApp();

  return (
    <footer className="w-full max-w-6xl min-w-0 mx-auto px-3.5 sm:px-6 pt-8 pb-24 md:pb-8 space-y-4">
      {/* Prominent Bottom Install App Banner */}
      <div className="card-border rounded-3xl bg-gradient-to-r from-primary/15 via-surface to-accent/15 border border-primary/35 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm sm:text-base font-extrabold text-text">
            {t.install.bannerTitle}
          </h3>
          <p className="text-xs text-muted">{t.install.bannerSub}</p>
        </div>
        <button
          onClick={triggerInstall}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold transition-all shrink-0 ${
            isInstalled
              ? 'bg-success/20 text-success border border-success/40'
              : 'bg-primary text-primary-fg hover:opacity-90 shadow-glow'
          }`}
        >
          {isInstalled ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
          <span>{isInstalled ? t.installed : t.installApp}</span>
        </button>
      </div>

      {/* Info row */}
      <div className="rounded-2xl bg-surface/80 border border-border/70 p-4 flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left text-[11px] text-muted">
        <div className="space-y-1">
          <p className="font-semibold text-text/90 flex items-center justify-center md:justify-start gap-2 flex-wrap">
            <span>{t.brandName}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1 text-success">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t.footer.offlineReady}
            </span>
            <span>•</span>
            <span>{t.autoUpdateInfo}</span>
          </p>
          <p>{t.footer.disclaimer}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {lastUpdated && (
            <span className="font-mono text-[10px]">
              {new Date(lastUpdated).toLocaleString('en-GB')}
            </span>
          )}
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-elevated border border-border">
            <WifiOff className="w-3 h-3 text-primary" />
            PWA
          </span>
        </div>
      </div>
    </footer>
  );
}
