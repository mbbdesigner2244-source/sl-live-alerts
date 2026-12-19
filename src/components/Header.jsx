import React, { useState, useRef, useEffect } from 'react';
import {
  ShieldAlert,
  Sun,
  Moon,
  Palette,
  Download,
  Check,
  WifiOff,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES, THEMES } from '../i18n/translations';

export default function Header({ onRefresh, isRefreshing }) {
  const {
    lang,
    setLang,
    t,
    theme,
    setTheme,
    isDark,
    toggleDarkLight,
    isOnline,
    isInstalled,
    triggerInstall,
  } = useApp();

  const [themeOpen, setThemeOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setThemeOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full max-w-full glass-panel border-b border-border/80">
      <div className="w-full max-w-7xl min-w-0 mx-auto px-3 sm:px-6 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Brand */}
          <div className="flex items-center gap-2.5 min-w-0 max-w-full">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-danger to-accent text-white shadow-danger shrink-0">
              <ShieldAlert className="w-5 h-5" />
              <span
                className={`absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-surface ${
                  isOnline ? 'bg-success' : 'bg-warning'
                }`}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight leading-none truncate">
                  {t.brandName}
                </h1>
                {isOnline ? (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold leading-normal bg-danger/15 text-danger border border-danger/30 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-danger animate-ping-soft shrink-0" />
                    <span>{t.liveBadge}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-warning/15 text-warning border border-warning/30 shrink-0">
                    <WifiOff className="w-3 h-3" />
                    {t.offlineBadge}
                  </span>
                )}
              </div>
              <p className="hidden md:block text-[11px] text-muted truncate mt-0.5">
                {t.brandTag}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
            {/* 3-Language Switcher */}
            <div
              className="flex items-center rounded-xl bg-surface-elevated border border-border p-0.5"
              role="group"
              aria-label="Language Switcher"
            >
              {LANGUAGES.map((item) => {
                const active = lang === item.code;
                return (
                  <button
                    key={item.code}
                    onClick={() => setLang(item.code)}
                    className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition-all ${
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

            {/* Refresh */}
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isRefreshing}
                title={t.refresh}
                className="p-2 rounded-xl bg-surface-elevated border border-border text-muted hover:text-primary hover:border-primary/50 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-primary' : ''}`} />
              </button>
            )}

            {/* Dark/Light Quick Toggle */}
            <button
              onClick={toggleDarkLight}
              title={isDark ? t.lightMode : t.darkMode}
              className="p-2 rounded-xl bg-surface-elevated border border-border text-muted hover:text-primary hover:border-primary/50 transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* 5-Theme Picker */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setThemeOpen((o) => !o)}
                title={t.theme}
                className="p-2 rounded-xl bg-surface-elevated border border-border text-muted hover:text-primary hover:border-primary/50 transition-colors"
              >
                <Palette className="w-4 h-4" />
              </button>

              {themeOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-surface border border-border shadow-2xl p-2 z-50">
                  <div className="px-2.5 py-1.5 text-[11px] font-bold text-muted uppercase tracking-wider">
                    {t.theme} (5)
                  </div>
                  {THEMES.map((item) => {
                    const active = theme === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setTheme(item.id);
                          setThemeOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-primary/15 text-primary border border-primary/30'
                            : 'text-text hover:bg-surface-elevated'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className="w-4 h-4 rounded-full border border-white/20 shrink-0"
                            style={{
                              background: `linear-gradient(135deg, ${item.bg} 45%, ${item.swatch} 55%)`,
                            }}
                          />
                          <span>{item.name}</span>
                        </span>
                        {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Prominent Top Install App Button */}
            <button
              onClick={triggerInstall}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm shrink-0 ${
                isInstalled
                  ? 'bg-success/15 text-success border border-success/40'
                  : 'bg-primary text-primary-fg hover:opacity-90 shadow-glow'
              }`}
            >
              {isInstalled ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              <span>{isInstalled ? t.installed : t.installApp}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
