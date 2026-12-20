import React, { useEffect, useState } from 'react';
import { X, Download, Zap, Bell, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ButtonSnowCap } from './SnowCap';

const DISMISS_KEY = 'sl_install_popup_dismissed_at';
const DISMISS_DAYS_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

function isDismissedRecently() {
  if (typeof window === 'undefined') return true;
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    if (!Number.isFinite(ts)) return false;
    return Date.now() - ts < DISMISS_DAYS_MS;
  } catch {
    return false;
  }
}

export default function InstallPromoPopup({ isInstalled, onInstallClick }) {
  const { lang } = useApp();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isInstalled || isDismissedRecently()) {
      setVisible(false);
      return;
    }
    const timer = setTimeout(() => {
      if (!isInstalled && !isDismissedRecently()) {
        setVisible(true);
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [isInstalled]);

  if (isInstalled || !visible) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {}
    setVisible(false);
  };

  const handleInstall = async () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {}
    if (typeof onInstallClick === 'function') {
      await onInstallClick();
    }
  };

  const title =
    lang === 'en'
      ? 'Install SL Live Alerts App'
      : lang === 'ta'
      ? 'SL Live Alerts செயலியை நிறுவவும்'
      : 'SL Live Alerts App එක ගන්න';

  const subtitle =
    lang === 'en'
      ? 'Faster access right from your Home Screen'
      : lang === 'ta'
      ? 'முகப்புத் திரையிலிருந்து உடனடி அணுகல்'
      : 'ඔබගේ Home Screen එකෙන්ම තත්පරයෙන් විවෘත කරන්න';

  const installLabel =
    lang === 'en'
      ? 'Install Now (Free)'
      : lang === 'ta'
      ? 'இப்போதே நிறுவவும் (இலவசம்)'
      : 'දැන්ම Install කරන්න (නොමිලේ)';

  const laterLabel = lang === 'en' ? 'Later' : lang === 'ta' ? 'பின்னர்' : 'පසුව';

  const benefits = [
    {
      icon: Zap,
      label: lang === 'en' ? 'Instant News' : lang === 'ta' ? 'உடனடி செய்தி' : 'ක්ෂණික පුවත්',
    },
    {
      icon: Bell,
      label: lang === 'en' ? 'Live Alerts' : lang === 'ta' ? 'எச்சரிக்கைகள்' : 'හදිසි දැනුම්දීම්',
    },
    {
      icon: ShieldAlert,
      label: 'Offline SOS',
    },
  ];

  return (
    <>
      {/* Subtle backdrop dim on mobile only */}
      <div
        aria-hidden="true"
        onClick={dismiss}
        className="no-print fixed inset-0 z-[59] bg-black/45 sm:hidden"
      />

      {/* Mobile: Bottom Sheet | Desktop: Floating Corner Card */}
      <div
        role="dialog"
        aria-modal="false"
        aria-label={title}
        className="no-print anim-sheet-up fixed bottom-0 inset-x-0 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-full sm:max-w-sm z-[60] bg-surface border-t sm:border border-border rounded-t-3xl sm:rounded-2xl shadow-2xl p-5 space-y-4"
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-surface-elevated text-muted hover:text-text flex items-center justify-center active:scale-95 transition-transform"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3.5 pr-7">
          <img
            src="/icons/icon-192.png"
            alt="SL Live Alerts"
            className="w-14 h-14 rounded-2xl shadow-md shrink-0 bg-surface-elevated"
          />
          <div className="min-w-0">
            <h3 className="text-base font-extrabold text-text leading-snug">{title}</h3>
            <p className="text-xs text-muted mt-0.5 leading-snug">{subtitle}</p>
          </div>
        </div>

        {/* 3 Compact Benefit Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <span
                key={b.label}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-elevated text-text text-[11px] font-bold"
              >
                <Icon className="w-3 h-3 text-primary shrink-0" />
                <span>{b.label}</span>
              </span>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 pt-0.5">
          <button
            type="button"
            onClick={handleInstall}
            className="snow-cap-btn w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-primary text-primary-fg text-sm font-extrabold shadow-md hover:opacity-90 active:scale-[0.98] transition-all"
          >
            <ButtonSnowCap />
            <Download className="w-4 h-4 shrink-0" />
            <span>{installLabel}</span>
          </button>

          <button
            type="button"
            onClick={dismiss}
            className="w-full py-1.5 rounded-xl text-xs font-bold text-muted hover:text-text active:scale-95 transition-colors"
          >
            {laterLabel}
          </button>
        </div>
      </div>
    </>
  );
}
