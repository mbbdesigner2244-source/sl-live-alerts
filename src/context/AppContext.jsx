import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { translations } from '../i18n/translations';
import { SRI_LANKA_DISTRICTS, getDistrictById } from '../data/sriLankaDistricts';
import { findNearestDistrict } from '../utils/geo';
import {
  getNotificationPermission,
  isNotificationsMuted,
  setNotificationsMuted,
  requestNotificationPermission,
} from '../services/notificationService';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('sl_lang') || 'si');
  // Theme Mode: 'system' (default Auto) | 'light' | 'dark'
  const [themeMode, setThemeMode] = useState(() => localStorage.getItem('sl_theme_mode') || 'system');
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (['news', 'sports', 'feed', 'weather', 'services', 'emergency'].includes(tab)) return tab;
    const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    if (p === '/sports' || p === '/cricket') return 'sports';
    if (p === '/alerts' || p === '/feed') return 'feed';
    if (p === '/weather') return 'weather';
    if (p === '/services') return 'services';
    if (p === '/sos' || p === '/emergency') return 'emergency';
    return 'news';
  });

  // Location state (Smart Auto-GPS + District fallback)
  const [districtId, setDistrictId] = useState(() => localStorage.getItem('sl_district') || 'colombo');
  const [coords, setCoords] = useState(() => {
    const d = getDistrictById(localStorage.getItem('sl_district') || 'colombo');
    return { lat: d.lat, lng: d.lng, isGps: false };
  });
  const [localityName, setLocalityName] = useState(() => localStorage.getItem('sl_locality') || '');
  const [gpsStatus, setGpsStatus] = useState('idle'); // 'idle' | 'loading' | 'active' | 'denied'
  const [showLocationPrompt, setShowLocationPrompt] = useState(false);

  // Notifications state
  const [notifPerm, setNotifPerm] = useState(() => getNotificationPermission());
  const [notifMuted, setNotifMuted] = useState(() => isNotificationsMuted());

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

  // Modals: Status Poster, Full Article Reader, Public Comments, AI Assistant
  const [posterPayload, setPosterPayload] = useState(null);
  const [readerItem, setReaderItem] = useState(null); // { type: 'alert' | 'news', data }
  const [commentsTarget, setCommentsTarget] = useState(null); // { id, title }
  const [aiState, setAiState] = useState({ open: false, initialPrompt: '' });

  const openAiWithPrompt = useCallback((prompt = '') => {
    setAiState({ open: true, initialPrompt: prompt });
  }, []);
  const closeAi = useCallback(() => {
    setAiState((prev) => ({ ...prev, open: false, initialPrompt: '' }));
  }, []);

  const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);

  // Listen to OS prefers-color-scheme changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme = themeMode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : themeMode;
  const isDark = resolvedTheme === 'dark';

  // Apply theme
  useEffect(() => {
    localStorage.setItem('sl_theme_mode', themeMode);
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    document.documentElement.classList.toggle('dark', isDark);
    const themeColorMeta = document.getElementById('meta-theme-color');
    if (themeColorMeta) themeColorMeta.setAttribute('content', isDark ? '#0b1120' : '#f8fafc');
  }, [themeMode, resolvedTheme, isDark]);

  // Apply language
  useEffect(() => {
    localStorage.setItem('sl_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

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

  // PWA beforeinstallprompt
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

  const cycleThemeMode = useCallback(() => {
    setThemeMode((prev) => (prev === 'system' ? 'light' : prev === 'light' ? 'dark' : 'system'));
  }, []);

  const selectDistrict = useCallback((id) => {
    const d = getDistrictById(id);
    setDistrictId(d.id);
    localStorage.setItem('sl_district', d.id);
    setLocalityName('');
    localStorage.removeItem('sl_locality');
    setCoords({ lat: d.lat, lng: d.lng, isGps: false });
    setGpsStatus('idle');
  }, []);

  const detectGps = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsStatus('denied');
      setShowLocationPrompt(true);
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
        setShowLocationPrompt(false);

        // Pinpoint Road / Village / District Reverse Geocoding via Cloudflare /api/geo (with BigDataCloud fallback)
        const fetchPinpointLocation = async () => {
          try {
            const apiRes = await fetch(`/api/geo?lat=${lat}&lon=${lng}`);
            if (apiRes.ok) {
              const ct = apiRes.headers.get('content-type') || '';
              if (ct.includes('application/json')) {
                const geo = await apiRes.json();
                if (geo?.label) {
                  setLocalityName(geo.label);
                  localStorage.setItem('sl_locality', geo.label);
                  return;
                }
              }
            }
          } catch {}

          // Direct Nominatim fallback (when running locally without Cloudflare Pages Functions)
          try {
            const nomRes = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
              { headers: { 'Accept-Language': 'en' } }
            );
            if (nomRes.ok) {
              const nom = await nomRes.json();
              const addr = nom?.address || {};
              const road = addr.road || addr.neighbourhood || '';
              const area = addr.village || addr.suburb || addr.hamlet || addr.town || addr.city || '';
              const district = (addr.state_district || addr.county || '').replace(/\s*District$/i, '').trim();
              let label = road && area && road.toLowerCase() !== area.toLowerCase() ? `${road}, ${area}` : area || road || '';
              if (district && !label.toLowerCase().includes(district.toLowerCase())) {
                label = label ? `${label} (${district})` : district;
              }
              if (label) {
                setLocalityName(label);
                localStorage.setItem('sl_locality', label);
                return;
              }
            }
          } catch {}

          // Final fallback: BigDataCloud
          try {
            const bdcRes = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&localityLanguage=en`
            );
            if (bdcRes.ok) {
              const geo = await bdcRes.json();
              const village = geo?.locality || geo?.city || '';
              const district = (geo?.principalSubdivision || '').replace(/\s*Province$/i, '').trim();
              const label = village && district ? `${village} (${district})` : village || district || '';
              if (label) {
                setLocalityName(label);
                localStorage.setItem('sl_locality', label);
              }
            }
          } catch {}
        };
        fetchPinpointLocation();
      },
      () => {
        setGpsStatus('denied');
        if (localStorage.getItem('sl_loc_dismissed') !== 'true') {
          setShowLocationPrompt(true);
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }, []);

  // Smart Auto-GPS detection on first mount
  useEffect(() => {
    if (!navigator.geolocation) {
      setShowLocationPrompt(true);
      return;
    }
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((res) => {
          if (res.state === 'granted') {
            detectGps();
          } else if (res.state === 'prompt') {
            detectGps();
          } else if (localStorage.getItem('sl_loc_dismissed') !== 'true') {
            setGpsStatus('denied');
            setShowLocationPrompt(true);
          }
        })
        .catch(() => detectGps());
    } else {
      detectGps();
    }
  }, [detectGps]);

  const dismissLocationPrompt = useCallback(() => {
    setShowLocationPrompt(false);
    localStorage.setItem('sl_loc_dismissed', 'true');
  }, []);

  const toggleNotifications = useCallback(async () => {
    if (notifPerm === 'default') {
      const perm = await requestNotificationPermission();
      setNotifPerm(perm);
      setNotifMuted(perm !== 'granted');
      return;
    }
    if (notifPerm === 'granted') {
      const next = !notifMuted;
      setNotificationsMuted(next);
      setNotifMuted(next);
    }
  }, [notifPerm, notifMuted]);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') setIsInstalled(true);
      } catch {}
      setDeferredPrompt(null);
      return;
    }
    setShowInstallModal(true);
  }, [deferredPrompt]);

  const t = translations[lang] || translations.si;
  const activeDistrict = getDistrictById(districtId);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t,
        themeMode,
        setThemeMode,
        resolvedTheme,
        isDark,
        cycleThemeMode,
        activeTab,
        setActiveTab,
        districtId,
        activeDistrict,
        selectDistrict,
        coords,
        localityName,
        gpsStatus,
        detectGps,
        showLocationPrompt,
        dismissLocationPrompt,
        notifPerm,
        notifMuted,
        toggleNotifications,
        isOnline,
        isInstalled,
        isIos,
        canNativeInstall: Boolean(deferredPrompt),
        showInstallModal,
        setShowInstallModal,
        triggerInstall,
        posterPayload,
        setPosterPayload,
        readerItem,
        setReaderItem,
        commentsTarget,
        setCommentsTarget,
        aiState,
        openAiWithPrompt,
        closeAi,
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
