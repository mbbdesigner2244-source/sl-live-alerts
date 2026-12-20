import React from 'react';
import {
  Sun,
  Moon,
  Monitor,
  Bell,
  BellOff,
  WifiOff,
  RefreshCw,
  Newspaper,
  Trophy,
  CloudSun,
  LayoutGrid,
  PhoneCall,
  Download,
  MapPin,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES, THEME_MODES, pickText } from '../i18n/translations';
import { ButtonSnowCap } from './SnowCap';

function FairyLightsStrand() {
  const colors = ['#fbbf24', '#e11d48', '#10b981', '#38bdf8'];
  return (
    <div
      aria-hidden="true"
      className="no-print w-full h-2.5 flex items-center justify-around px-2 overflow-hidden pointer-events-none select-none border-b border-amber-400/15"
    >
      {Array.from({ length: 18 }).map((_, i) => {
        const c = colors[i % colors.length];
        return (
          <span
            key={i}
            className="fairy-bulb w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: c, animationDelay: `${(i % 5) * 0.45}s` }}
          />
        );
      })}
    </div>
  );
}

function BrandShieldLogo() {
  return (
    <div className="relative flex items-center justify-center w-8 h-8 rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-600 text-white shadow-sm shrink-0 overflow-visible">
      <svg
        viewBox="0 0 40 28"
        className="no-print santa-hat-anim absolute -top-2.5 -left-1.5 w-6 h-4.5 pointer-events-none z-10"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="santaVelvet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
        </defs>
        <path
          d="M5 20C7 8 18 2 31 11C33 12.5 34.5 14 36 16L25 18C22 14 17 14 14 19L5 20Z"
          fill="url(#santaVelvet)"
        />
        <rect x="3" y="17" width="24" height="5.5" rx="2.75" fill="#f8fafc" />
        <circle cx="35.5" cy="16.5" r="3.4" fill="#ffffff" />
      </svg>

      <svg viewBox="0 0 32 32" className="w-4 h-4" fill="none" aria-hidden="true">
        <path
          d="M16 4L25 7.6V14.8C25 20.8 21.1 25.4 16 27.6C10.9 25.4 7 20.8 7 14.8V7.6L16 4Z"
          fill="white"
          fillOpacity="0.95"
        />
        <path
          d="M11.8 15.8L14.7 18.7L20.5 12.6"
          stroke="#047857"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default function Header({
  onRefresh,
  isRefreshing,
  counts = {},
  hasLiveSports = false,
  isInstalled = false,
  onInstallClick,
  onOpenLocation,
}) {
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
    activeTab,
    setActiveTab,
    localityName,
    activeDistrict,
  } = useApp();

  const currentThemeObj = THEME_MODES.find((m) => m.id === themeMode) || THEME_MODES[0];
  const ThemeIcon = themeMode === 'light' ? Sun : themeMode === 'dark' ? Moon : Monitor;
  const notifActive = notifPerm === 'granted' && !notifMuted;
  const locationLabel = localityName || pickText(activeDistrict.name, lang);

  // 6 Tabs: News (Default) -> Sports -> Alerts -> Weather -> Services -> SOS
  const navItems = [
    { id: 'news', label: t.nav.news, icon: Newspaper },
    {
      id: 'sports',
      label: lang === 'si' ? 'ක්‍රීඩා' : lang === 'ta' ? 'விளையாட்டு' : 'Sports',
      icon: Trophy,
      liveDot: hasLiveSports,
    },
    { id: 'feed', label: t.nav.feed, icon: Bell, badge: counts.alerts },
    { id: 'weather', label: t.nav.weather, icon: CloudSun, badge: counts.highWater },
    { id: 'services', label: t.nav.services, icon: LayoutGrid },
    { id: 'emergency', label: t.nav.emergency, icon: PhoneCall, isSos: true },
  ];

  const handleTabClick = (id) => {
    setActiveTab(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full max-w-full glass-panel header-ice-edge">
      <FairyLightsStrand />
      <div className="w-full max-w-6xl min-w-0 mx-auto px-2.5 sm:px-6 pt-2 pb-1.5 space-y-1.5">
        {/* ROW 1: Unclipped Full Brand Name (Left) + Compact Right-Aligned Icons */}
        <div className="flex items-center justify-between gap-1.5 min-w-0">
          <div className="flex items-center gap-2 min-w-0 shrink-0">
            <BrandShieldLogo />
            <div className="flex items-center gap-1.5">
              <h1 className="text-[13px] sm:text-base font-extrabold tracking-tight text-text whitespace-nowrap">
                {t.brandName}
              </h1>
              {isOnline ? (
                <span
                  title={t.liveBadge}
                  className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"
                />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-amber-500 shrink-0" title={t.offlineBadge} />
              )}
            </div>
          </div>

          <div className="ml-auto flex items-center gap-1 shrink-0">
            {onOpenLocation && (
              <button
                onClick={onOpenLocation}
                title={`${t.location.title}: ${locationLabel}`}
                aria-label={`${t.location.title}: ${locationLabel}`}
                className="w-8 h-8 sm:w-auto sm:px-2.5 rounded-xl bg-surface-elevated border border-border text-primary hover:border-primary/50 active:scale-95 transition-all flex items-center justify-center gap-1"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden md:inline text-[11px] font-bold text-text max-w-[100px] truncate">
                  {locationLabel}
                </span>
              </button>
            )}

            <button
              onClick={toggleNotifications}
              aria-label="Notifications"
              title={
                notifPerm === 'denied'
                  ? t.notifications.blocked
                  : notifActive
                  ? t.notifications.enabled
                  : notifPerm === 'granted'
                  ? t.notifications.muted
                  : t.notifications.enable
              }
              className={`w-8 h-8 rounded-xl border active:scale-95 transition-all flex items-center justify-center ${
                notifActive
                  ? 'bg-primary/12 text-primary border-primary/30'
                  : 'bg-surface-elevated text-muted border-border hover:text-text'
              }`}
            >
              {notifActive ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={cycleThemeMode}
              aria-label="Theme"
              title={`${t.theme}: ${pickText(currentThemeObj.label, lang)}`}
              className="w-8 h-8 rounded-xl bg-surface-elevated border border-border text-muted hover:text-primary active:scale-95 transition-all flex items-center justify-center"
            >
              <ThemeIcon className="w-3.5 h-3.5" />
            </button>

            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isRefreshing}
                aria-label="Refresh"
                title={t.refresh}
                className="w-8 h-8 rounded-xl bg-surface-elevated border border-border text-muted hover:text-primary active:scale-95 transition-all flex items-center justify-center"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-primary' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* ROW 2: Prominent Centered Christmas Banner */}
        <div className="no-print w-full flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center rounded-xl bg-surface-elevated border border-border p-0.5 shrink-0">
            {LANGUAGES.map((item) => {
              const active = lang === item.code;
              return (
                <button
                  key={item.code}
                  onClick={() => setLang(item.code)}
                  className={`px-1.5 sm:px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all active:scale-95 ${
                    active ? 'bg-primary text-primary-fg shadow-sm' : 'text-muted hover:text-text'
                  }`}
                >
                  {item.short}
                </button>
              );
            })}
          </div>

          <div className="festive-banner-glow flex-1 min-w-0 text-center px-2 py-1 rounded-xl bg-gradient-to-r from-rose-600/15 via-amber-500/20 to-emerald-600/15 border border-amber-500/35">
            <span className="text-[11px] sm:text-xs font-extrabold tracking-wide text-text whitespace-nowrap truncate block">
              {lang === 'ta'
                ? '🎄 இனிய கிறிஸ்துமஸ் நல்வாழ்த்துக்கள்! ✨'
                : lang === 'en'
                ? '🎄 Merry Christmas! ✨'
                : '🎄 සුබ නත්තලක් වේවා! ✨'}
            </span>
          </div>

          {!isInstalled && onInstallClick && (
            <button
              onClick={onInstallClick}
              title={lang === 'en' ? 'Install App' : lang === 'ta' ? 'App நிறுவவும்' : 'App එක ගන්න'}
              className="no-print snow-cap-btn inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-primary text-primary-fg text-[10px] font-extrabold shadow-sm hover:opacity-90 active:scale-95 transition-all shrink-0"
            >
              <ButtonSnowCap />
              <Download className="w-3 h-3 shrink-0" />
              <span className="hidden sm:inline">{lang === 'en' ? 'Install' : 'App'}</span>
            </button>
          )}
        </div>

        {/* 6-Tab Navigation Bar: News | Sports | Alerts | Weather | Services | SOS */}
        <nav
          aria-label="Primary Navigation"
          className="w-full max-w-full min-w-0 pt-1.5 border-t border-border/50"
        >
          <div className="grid grid-cols-6 w-full gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`relative flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 py-1.5 px-0.5 sm:px-2 rounded-xl text-[9.5px] sm:text-xs font-bold transition-all duration-150 active:scale-[0.97] min-w-0 border ${
                    active
                      ? item.isSos
                        ? 'snow-cap-btn bg-danger text-white border-danger shadow-sm'
                        : 'snow-cap-btn bg-primary text-primary-fg border-primary shadow-sm'
                      : item.isSos
                      ? 'bg-danger/10 text-danger border-danger/20 hover:bg-danger/15'
                      : 'bg-surface-elevated/70 text-muted border-transparent hover:text-text hover:border-border'
                  }`}
                >
                  {active && <ButtonSnowCap />}
                  <div className="relative shrink-0">
                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    {item.liveDot && (
                      <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-emerald-500 animate-pulse ring-1 ring-surface" />
                    )}
                    {item.badge > 0 && (
                      <span
                        className={`sm:hidden absolute -top-1.5 -right-2 min-w-[13px] h-3.5 px-0.5 rounded-full text-[8px] font-extrabold flex items-center justify-center leading-none ${
                          active ? 'bg-black/25 text-white' : 'bg-primary text-primary-fg'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="truncate max-w-full leading-tight">{item.label}</span>
                  {item.badge > 0 && (
                    <span
                      className={`hidden sm:inline-flex px-1.5 py-0.5 rounded-full text-[9px] font-extrabold leading-none ${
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
