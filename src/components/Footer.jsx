import React from 'react';
import { ShieldCheck, Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FooterSnowGround, ButtonSnowCap } from './SnowCap';

export default function Footer({ lastUpdated, isInstalled = false, onInstallClick }) {
  const { t, lang } = useApp();

  return (
    <footer className="w-full max-w-6xl min-w-0 mx-auto px-3.5 sm:px-6 pt-8 pb-24 space-y-4">
      {!isInstalled && onInstallClick && (
        <div className="no-print flex justify-center">
          <button
            onClick={onInstallClick}
            className="snow-cap-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-primary text-primary-fg text-xs sm:text-sm font-extrabold shadow-md hover:opacity-90 active:scale-95 transition-all"
          >
            <ButtonSnowCap />
            <Download className="w-4 h-4 shrink-0" />
            <span>
              {lang === 'en'
                ? 'Install SL Live Alerts App'
                : lang === 'ta'
                ? 'SL Live Alerts App ஐ நிறுவவும்'
                : 'SL Live Alerts App එක Install කරන්න'}
            </span>
          </button>
        </div>
      )}
      <div className="rounded-2xl bg-surface/80 border border-border/70 p-4 flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left text-[11px] text-muted">
        <div className="space-y-1">
          <p className="font-semibold text-text/90 flex items-center justify-center md:justify-start gap-2 flex-wrap">
            <span>{t.brandName}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t.footer.offlineReady}
            </span>
            <span>•</span>
            <span>100% Live Network Data</span>
          </p>
          <p>{t.footer.disclaimer}</p>
        </div>
        {lastUpdated && (
          <span className="font-mono text-[10px] shrink-0">
            {new Date(lastUpdated).toLocaleString('en-GB')}
          </span>
        )}
      </div>
      <FooterSnowGround />
    </footer>
  );
}
