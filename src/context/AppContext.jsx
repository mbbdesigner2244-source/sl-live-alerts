import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { translations, THEMES } from '../i18n/translations';
import { SRI_LANKA_DISTRICTS, getDistrictById } from '../data/sriLankaDistricts';
import { findNearestDistrict } from '../utils/geo';

const AppContext = createContext(null);

const THEME_META_COLORS = {
  midnight: '#060b14',
  daylight: '#f1f5f9',
  cyber: '#040d0a',
  ocean: '#030e1c',
  contrast: '#000000',
};

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('sl_lang') || 'si');
  const [theme, setTheme] = useState(() => localStorage.getItem('sl_theme') || 'midnight');
  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    return ['feed', 'water', 'weather', 'map', 'emergency'].includes(tab) ? tab : 'feed';
  });

  // Location state (GPS or selected district)
  const [districtId, setDistrictId] = useState(() => localStorage.getItem('sl_district') || 'colombo');
  const [coords, setCoords] = useState(() => {
    const d = getDistrictById(localStorage.getItem('sl_district') || 'colombo');
    return { lat: d.lat, lng: d.lng, isGps: false };
  });
  const [gpsStatus, setGpsStatus] = useState('idle'); // 'idle' | 'loading' | 'active' | 'denied'

  // Online / offline
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // PWA install prompt
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(
    () =>
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
  );
  const [showInstallModal, setShowInstallModal] = useState(false);

  // Status Poster modal payload ({ type: 'alert'|'water', data: ... })
  const [posterPayload, setPosterPayload] = useState(null);

  const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);

  // Apply language
  useEffect(() => {
    localStorage.setItem('sl_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  // Apply theme & dark/light class
  useEffect(() => {
    localStorage.setItem('sl_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    const meta = THEMES.find((t) => t.id === theme) || THEMES[0];
    document.documentElement.classList.toggle('dark', meta.mode === 'dark');
    const themeColorMeta = document.getElementById('meta-theme-color');
    if (themeColorMeta) themeColorMeta.setAttribute('content', THEME_META_COLORS[theme] || '#060b14');
  }, [theme]);

  // Online/offline listeners
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // PWA beforeinstallprompt listener
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const installedHandler = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowInstallModal(false);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', installedHandler);
    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, []);

  const toggleDarkLight = useCallback(() => {
    setTheme((prev) => (prev === 'daylight' ? 'midnight' : 'daylight'));
  }, []);

  const selectDistrict = useCallback((id) => {
    const d = getDistrictById(id);
    setDistrictId(d.id);
    localStorage.setItem('sl_district', d.id);
    setCoords({ lat: d.lat, lng: d.lng, isGps: false });
    setGpsStatus('idle');
  }, []);

  const detectGps = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsStatus('denied');
      return;
    }
    setGpsStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords({ lat, lng, isGps: true });
        const nearest = findNearestDistrict(lat, lng, SRI_LANKA_DISTRICTS);
        setDistrictId(nearest.id);
        localStorage.setItem('sl_district', nearest.id);
        setGpsStatus('active');
      },
      () => {
        setGpsStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 120000 }
    );
  }, []);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          setIsInstalled(true);
        }
      } catch {}
      setDeferredPrompt(null);
      return;
    }
    setShowInstallModal(true);
  }, [deferredPrompt]);

  const t = translations[lang] || translations.si;
  const activeDistrict = getDistrictById(districtId);
  const isDark = theme !== 'daylight';

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t,
        theme,
        setTheme,
        isDark,
        toggleDarkLight,
        activeTab,
        setActiveTab,
        districtId,
        activeDistrict,
        selectDistrict,
        coords,
        gpsStatus,
        detectGps,
        isOnline,
        isInstalled,
        isIos,
        canNativeInstall: Boolean(deferredPrompt),
        showInstallModal,
        setShowInstallModal,
        triggerInstall,
        posterPayload,
        setPosterPayload,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
