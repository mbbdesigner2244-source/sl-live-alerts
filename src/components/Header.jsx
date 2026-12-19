import React from 'react';
import {
  Sun,
  Moon,
  Monitor,
  Bell,
  BellOff,
  Download,
  Check,
  WifiOff,
  RefreshCw,
  Newspaper,
  Coins,
  CloudSun,
  Map as MapIcon,
  PhoneCall,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES, THEME_MODES, pickText } from '../i18n/translations';

function BrandShieldLogo() {
  return (
    <div className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-teal-600 to-sky-600 text-white shadow-sm shrink-0">
      <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" aria-hidden="true">
        <path
          d="M16 4L25 7.6V14.8C25 20.8 21.1 25.4 16 27.6C10.9 25.4 7 20.8 7 14.8V7.6L16 4Z"
          fill="white"
          fillOpacity="0.94"
        />
        <path
          d="M11.8 15.8L14.7 18.7L20.5 12.6"
          stroke="#0d9488"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-teal-300 ring-2 ring-surface animate-pulse" />
    </div>
  );
}

export default function Header({ onRefresh, isRefreshing, counts = {} }) {
  const {
    lang,
    setLang,
    t,
    themeMode,
    cycleThemeMode,
    notifPerm,
    notifMuted,
    toggleNotifications,
    isOnline,
    isInstalled,
    triggerInstall,
    activeTab,
    setActiveTab,
  } = useApp();

  const navItems = [
    { id: 'feed', label: t.nav.feed, icon: Bell, badge: counts.alerts },
    { id: 'news', label: t.nav.news, icon: Newspaper },
    { id: 'rates', label: t.nav.rates, icon: Coins },
    { id: 'water', label: t.nav.water, icon: CloudSun, badge: counts.highWater },
    { id: 'map', label: t.nav.map, icon: MapIcon },
    { id: 'emergency', label: t.nav.emergency, icon: PhoneCall, isSos: true },
  ];

  const handleTabClick = (id) => {
    setActiveTab(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentThemeObj = THEME_MODES.find((m) => m.id === themeMode) || THEME_MODES[0];
  const ThemeIcon = themeMode === 'light' ? Sun : themeMode === 'dark' ? Moon : Monitor;

  const notifActive = notifPerm === 'granted' && !notifMuted;

  return (
    <header className="sticky top-0 z-40 w-full max-w-full glass-panel border-b border-border/70">
      <div className="w-full max-w-6xl min-w-0 mx-auto px-3.5 sm:px-6 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Calm Teal/Blue Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandShieldLogo />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-text truncate">
                  {t.brandName}
                </h1>
                {isOnline ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {t.liveBadge}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 shrink-0">
                    <WifiOff className="w-3 h-3" />
                    {t.offlineBadge}
                  </span>
                )}
              </div>
              <p className="hidden sm:block text-[11px] text-muted truncate">
                {t.brandTag}
              </p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            {/* 3-Language Switcher */}
            <div className="flex items-center rounded-xl bg-surface-elevated border border-border p-0.5">
              {LANGUAGES.map((item) => {
                const active = lang === item.code;
                return (
                  <button
                    key={item.code}
                    onClick={() => setLang(item.code)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      active
                        ? 'bg-primary text-primary-fg shadow-sm'
                        : 'text-muted hover:text-text'
                    }`}
                  >
                    <span className="hidden sm:inline">{item.label}</span>
                    <span className="sm:hidden">{item.short}</span>
                  </button>
                );
              })}
            </div>

            {/* Smart Notifications Toggle */}
            <button
              onClick={toggleNotifications}
              title={
                notifPerm === 'denied'
                  ? t.notifications.blocked
                  : notifActive
                  ? t.notifications.enabled
                  : notifPerm === 'granted'
                  ? t.notifications.muted
                  : t.notifications.enable
              }
              className={`p-2 rounded-xl border transition-colors ${
                notifActive
                  ? 'bg-primary/12 text-primary border-primary/30'
                  : 'bg-surface-elevated text-muted border-border hover:text-text'
              }`}
            >
              {notifActive ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            </button>

            {/* 3-Mode Theme Switcher (Auto / Light / Dark) */}
            <button
              onClick={cycleThemeMode}
              title={`${t.theme}: ${pickText(currentThemeObj.label, lang)}`}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-surface-elevated border border-border text-muted hover:text-primary transition-colors text-[11px] font-bold"
            >
              <ThemeIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">
                {themeMode === 'system' ? 'Auto' : themeMode === 'light' ? 'Light' : 'Dark'}
              </span>
            </button>

            {/* Refresh */}
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isRefreshing}
                title={t.refresh}
                className="p-2 rounded-xl bg-surface-elevated border border-border text-muted hover:text-primary transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-primary' : ''}`} />
              </button>
            )}

            {/* Install App Pill */}
            <button
              onClick={triggerInstall}
              className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all shrink-0 ${
                isInstalled
                  ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-primary text-primary-fg hover:opacity-90'
              }`}
            >
              {isInstalled ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isInstalled ? t.installed : t.installApp}</span>
            </button>
          </div>
        </div>

        {/* Sticky Top Scrollable Icon Navigation Bar (Zero Netlify Badge Overlap) */}
        <nav
          aria-label="Primary Navigation"
          className="w-full max-w-full min-w-0 pt-2.5 mt-2 border-t border-border/50"
        >
          <div className="w-full max-w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-all shrink-0 ${
                    active
                      ? item.isSos
                        ? 'bg-danger text-white border-danger shadow-sm'
                        : 'bg-primary text-primary-fg border-primary shadow-sm'
                      : item.isSos
                      ? 'bg-danger/10 text-danger border-danger/25 hover:bg-danger/15'
                      : 'bg-surface-elevated/80 text-muted border-transparent hover:text-text hover:border-border'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                  {item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[9px] font-extrabold leading-none ${
                        active ? 'bg-black/20 text-white' : 'bg-surface text-text'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
