import React, { useEffect, useRef } from 'react';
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
  Download,
  MapPin,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES, THEME_MODES, pickText } from '../i18n/translations';
import { ButtonSnowCap } from './SnowCap';
import { useScrolledHysteresis } from '../hooks/useScrolledHysteresis';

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
    <div
      className="relative w-10 h-10 shrink-0 overflow-visible select-none"
      style={{ perspective: '600px' }}
    >
      {/* Magical Twinkling Christmas Stars synced with 5s Y-axis coin spin */}
      <svg
        viewBox="0 0 12 12"
        aria-hidden="true"
        className="no-print magic-star magic-star-1 absolute -top-2.5 -right-2 w-3.5 h-3.5 pointer-events-none z-30"
        fill="#fbbf24"
      >
        <path d="M6 0L7.5 4.5L12 6L7.5 7.5L6 12L4.5 7.5L0 6L4.5 4.5L6 0Z" />
      </svg>
      <svg
        viewBox="0 0 12 12"
        aria-hidden="true"
        className="no-print magic-star magic-star-2 absolute -bottom-1.5 -left-2.5 w-3 h-3 pointer-events-none z-30"
        fill="#ffffff"
      >
        <path d="M6 0L7.5 4.5L12 6L7.5 7.5L6 12L4.5 7.5L0 6L4.5 4.5L6 0Z" />
      </svg>
      <svg
        viewBox="0 0 12 12"
        aria-hidden="true"
        className="no-print magic-star magic-star-3 absolute -bottom-2 -right-1.5 w-2.5 h-2.5 pointer-events-none z-30"
        fill="#7dd3fc"
      >
        <path d="M6 0L7.5 4.5L12 6L7.5 7.5L6 12L4.5 7.5L0 6L4.5 4.5L6 0Z" />
      </svg>

      {/* Upright Santa Hat hanging gracefully OUTSIDE top-left (gentle hop during spin) */}
      <svg
        viewBox="0 0 48 36"
        className="no-print santa-hat-hop absolute -top-4 -left-3.5 w-10 h-7 pointer-events-none z-20"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="santaVelvet" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="55%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
        </defs>
        <path
          d="M42 22 C38 9, 25 2, 12 9 C7 12, 4 17, 5 22 L11 21 C12 16, 15 14, 19 15 C22 16, 20 20, 17 24 L42 22 Z"
          fill="url(#santaVelvet)"
        />
        <path
          d="M36 17 C33 10, 25 7, 17 10"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <rect
          x="16"
          y="19"
          width="28"
          height="6.5"
          rx="3.25"
          fill="#f8fafc"
          stroke="rgba(148,163,184,0.35)"
          strokeWidth="0.6"
        />
        <circle cx="5.5" cy="23.5" r="4.2" fill="#ffffff" stroke="rgba(148,163,184,0.3)" strokeWidth="0.6" />
      </svg>

      {/* True Chunky 10px Extruded 3D Medallion Wrapper (10 slices -4px..+4px) */}
      <div className="logo-coin-spin relative w-10 h-10" style={{ transformStyle: 'preserve-3d' }}>
        {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((z, idx) => (
          <div
            key={z}
            aria-hidden="true"
            className="absolute inset-0 rounded-2xl"
            style={{
              transform: `translateZ(${z}px)`,
              backgroundColor: idx % 3 === 0 ? '#065f46' : idx % 3 === 1 ? '#047857' : '#059669',
            }}
          />
        ))}

        {/* Front Face (+5px) with 3D cushion & glossy bevel */}
        <div
          className="logo-coin-face absolute inset-0 rounded-2xl text-white flex items-center justify-center overflow-hidden"
          style={{
            transform: 'translateZ(5px)',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            background:
              'radial-gradient(circle at 24% 20%, #34d399 0%, #059669 45%, #064e3b 100%)',
            boxShadow:
              'inset 0 2px 3px rgba(255,255,255,0.45), inset 0 -3px 5px rgba(0,0,0,0.4)',
          }}
        >
          <span className="logo-coin-sheen pointer-events-none" aria-hidden="true" />
          <svg viewBox="0 0 32 32" className="w-5 h-5 relative z-10" fill="none" aria-hidden="true">
            <path
              d="M16 4L25 7.6V14.8C25 20.8 21.1 25.4 16 27.6C10.9 25.4 7 20.8 7 14.8V7.6L16 4Z"
              fill="white"
              fillOpacity="0.96"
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

        {/* Back Face (+5px rotated 180deg) — Gold/Emerald Metallic Shimmer */}
        <div
          className="logo-coin-face absolute inset-0 rounded-2xl text-white flex items-center justify-center overflow-hidden"
          style={{
            transform: 'rotateY(180deg) translateZ(5px)',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            background:
              'radial-gradient(circle at 24% 20%, #fcd34d 0%, #059669 52%, #064e3b 100%)',
            boxShadow:
              'inset 0 2px 3px rgba(255,255,255,0.45), inset 0 -3px 5px rgba(0,0,0,0.4)',
          }}
        >
          <svg viewBox="0 0 32 32" className="w-5 h-5 relative z-10" fill="none" aria-hidden="true">
            <path
              d="M16 4L25 7.6V14.8C25 20.8 21.1 25.4 16 27.6C10.9 25.4 7 20.8 7 14.8V7.6L16 4Z"
              fill="#fef3c7"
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
      </div>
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

  // 5 Roomy Tabs ONLY — Zero truncation, SOS moved to Floating Side Pill + Services Card
  const navItems = [
    { id: 'news', label: lang === 'si' ? 'පුවත්' : lang === 'ta' ? 'செய்தி' : 'News', icon: Newspaper },
    {
      id: 'sports',
      label: lang === 'si' ? 'ක්‍රීඩා' : lang === 'ta' ? 'விளையா' : 'Sports',
      icon: Trophy,
      liveDot: hasLiveSports,
    },
    { id: 'feed', label: 'Alerts', icon: Bell, badge: counts.alerts },
    { id: 'weather', label: lang === 'si' ? 'කාලගුණ' : lang === 'ta' ? 'வானிலை' : 'Weather', icon: CloudSun, badge: counts.highWater },
    { id: 'services', label: lang === 'si' ? 'සේවා' : lang === 'ta' ? 'சேவை' : 'Services', icon: LayoutGrid },
  ];

  const isScrolled = useScrolledHysteresis(56, 16);
  const headerRef = useRef(null);

  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof document === 'undefined') return;
    const syncHeight = () => {
      document.documentElement.style.setProperty('--sl-header-h', `${el.offsetHeight}px`);
    };
    syncHeight();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncHeight) : null;
    ro?.observe(el);
    window.addEventListener('resize', syncHeight, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncHeight);
    };
  }, [isScrolled]);

  const handleTabClick = (id) => {
    setActiveTab(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full max-w-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-md header-ice-edge shadow-sm overflow-visible transition-all duration-200"
    >
      <FairyLightsStrand />
      <div
        className={`w-full max-w-6xl min-w-0 mx-auto px-3 sm:px-6 overflow-visible transition-all duration-200 ${
          isScrolled ? 'pt-1 pb-1 space-y-1' : 'pt-2 pb-1.5 space-y-1.5'
        }`}
      >
        {/* ROW 1: Clear Brand Name (Left) + Balanced Icons strictly inside viewport (Right) */}
        <div className="anim-header-drop flex items-center justify-between gap-1.5 min-w-0 overflow-visible">
          <div className="flex items-center gap-2 min-w-0 shrink">
            <BrandShieldLogo />
            <div className="flex items-center gap-1.5 min-w-0">
              <h1 className="text-[16px] sm:text-[22px] font-extrabold tracking-tight text-text whitespace-nowrap leading-none">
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

          <div className="ml-auto flex items-center gap-1 sm:gap-1.5 shrink-0">
            {onOpenLocation && (
              <button
                onClick={onOpenLocation}
                title={`${t.location.title}: ${locationLabel}`}
                aria-label={`${t.location.title}: ${locationLabel}`}
                className="w-9 h-9 sm:w-auto sm:h-10 sm:px-3 rounded-2xl bg-surface-elevated/90 text-primary hover:bg-primary/10 active:scale-95 transition-all flex items-center justify-center gap-1.5"
              >
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span className="hidden md:inline text-xs font-bold text-text max-w-[110px] truncate">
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
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl active:scale-95 transition-all flex items-center justify-center ${
                notifActive
                  ? 'bg-primary/15 text-primary'
                  : 'bg-surface-elevated/90 text-muted hover:text-text'
              }`}
            >
              {notifActive ? <Bell className="w-4 h-4 sm:w-5 sm:h-5" /> : <BellOff className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>

            <button
              onClick={cycleThemeMode}
              aria-label="Theme"
              title={`${t.theme}: ${pickText(currentThemeObj.label, lang)}`}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-surface-elevated/90 text-muted hover:text-primary active:scale-95 transition-all flex items-center justify-center"
            >
              <ThemeIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isRefreshing}
                aria-label="Refresh"
                title={t.refresh}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-surface-elevated/90 text-muted hover:text-primary active:scale-95 transition-all flex items-center justify-center"
              >
                <RefreshCw className={`w-4 h-4 sm:w-5 sm:h-5 ${isRefreshing ? 'animate-spin text-primary' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* ROW 2: Roomy Language Buttons + Calm Centered Christmas Banner + Install */}
        <div className="anim-banner-scale flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center rounded-2xl bg-surface-elevated/90 p-1 shrink-0">
            {LANGUAGES.map((item) => {
              const active = lang === item.code;
              return (
                <button
                  key={item.code}
                  onClick={() => setLang(item.code)}
                  className={`min-h-[36px] px-3 rounded-xl text-xs sm:text-sm font-bold transition-all active:scale-95 ${
                    active ? 'bg-primary text-primary-fg shadow-sm' : 'text-muted hover:text-text'
                  }`}
                >
                  {item.short}
                </button>
              );
            })}
          </div>

          <div className="no-print festive-banner-glow flex-1 min-w-0 text-center px-2.5 py-2 rounded-2xl bg-gradient-to-r from-rose-600/10 via-amber-500/15 to-emerald-600/10">
            <span className="text-xs sm:text-sm font-extrabold text-text whitespace-nowrap truncate block">
              {lang === 'ta'
                ? '🎄 இனிய கிறிஸ்துமஸ்!'
                : lang === 'en'
                ? '🎄 Merry Christmas!'
                : '🎄 සුබ නත්තලක් වේවා!'}
            </span>
          </div>

          {!isInstalled && onInstallClick && (
            <button
              onClick={onInstallClick}
              title={lang === 'en' ? 'Install App' : lang === 'ta' ? 'App நிறுவவும்' : 'App එක ගන්න'}
              className="no-print snow-cap-btn min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-2xl bg-primary text-primary-fg text-xs font-extrabold shadow-sm hover:opacity-90 active:scale-95 transition-all shrink-0"
            >
              <ButtonSnowCap />
              <Download className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{lang === 'en' ? 'Install' : 'App'}</span>
            </button>
          )}
        </div>

        {/* 5 Roomy Navigation Tabs (min-h-[58px], large icons, ZERO truncation!) */}
        <nav
          aria-label="Primary Navigation"
          className="w-full max-w-full min-w-0 pt-1"
        >
          <div className="grid grid-cols-5 w-full gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`relative ${
                    isScrolled ? 'min-h-[46px] py-1' : 'min-h-[58px] py-2'
                  } flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 px-1 sm:px-3 rounded-2xl text-[12px] sm:text-sm font-bold transition-all duration-200 active:scale-[0.97] min-w-0 ${
                    active
                      ? 'snow-cap-btn bg-primary text-primary-fg shadow-sm'
                      : 'bg-surface-elevated/80 text-muted hover:text-text'
                  }`}
                >
                  {active && <ButtonSnowCap />}
                  <div className="relative shrink-0">
                    <Icon className="w-[22px] h-[22px]" />
                    {item.liveDot && (
                      <span className="absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse ring-2 ring-surface" />
                    )}
                    {item.badge > 0 && (
                      <span
                        className={`sm:hidden absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-extrabold flex items-center justify-center leading-none ${
                          active ? 'bg-black/25 text-white' : 'bg-primary text-primary-fg'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="whitespace-nowrap leading-tight">{item.label}</span>
                  {item.badge > 0 && (
                    <span
                      className={`hidden sm:inline-flex px-1.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none ${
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
