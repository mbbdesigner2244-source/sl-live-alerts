import React from 'react';
import { X, Download, Smartphone, Share } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function InstallModal() {
  const { showInstallModal, setShowInstallModal, isIos, canNativeInstall, triggerInstall, t } = useApp();

  if (!showInstallModal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface border border-border rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-primary/15 text-primary border border-primary/30">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-text">
              {t.install.modalTitle}
            </h3>
          </div>
          <button
            onClick={() => setShowInstallModal(false)}
            className="p-1.5 rounded-xl bg-surface-elevated border border-border text-muted hover:text-text"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-muted leading-relaxed">{t.install.bannerSub}</p>

        {canNativeInstall ? (
          <button
            onClick={triggerInstall}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-primary text-primary-fg font-extrabold text-sm shadow-glow"
          >
            <Download className="w-4 h-4" />
            <span>{t.install.androidBtn}</span>
          </button>
        ) : isIos ? (
          <div className="rounded-2xl bg-surface-elevated border border-border p-4 space-y-2.5 text-xs text-text">
            <div className="font-extrabold text-primary flex items-center gap-1.5">
              <Share className="w-4 h-4" />
              {t.install.iosTitle}
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-muted leading-relaxed">
              <li>{t.install.iosStep1}</li>
              <li>{t.install.iosStep2}</li>
              <li>{t.install.iosStep3}</li>
            </ol>
          </div>
        ) : (
          <div className="rounded-2xl bg-surface-elevated border border-border p-4 text-xs text-text leading-relaxed">
            {t.install.genericHint}
          </div>
        )}
      </div>
    </div>
  );
}
