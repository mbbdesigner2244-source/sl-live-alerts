import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FooterSnowGround } from './SnowCap';

export default function Footer({ lastUpdated }) {
  const { t } = useApp();

  return (
    <footer className="w-full max-w-6xl min-w-0 mx-auto px-3.5 sm:px-6 pt-8 pb-24">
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
