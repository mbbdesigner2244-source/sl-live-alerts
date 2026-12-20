import { useCallback, useEffect, useState } from 'react';

function detectStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator?.standalone === true ||
    document.referrer?.startsWith('android-app://')
  );
}

function detectIOS() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isAppleMobile = /iphone|ipad|ipod/i.test(ua);
  const isIpadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return isAppleMobile || isIpadOS;
}

function detectInAppBrowser() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|Instagram|WhatsApp|Line\/|Twitter|Telegram|wv\)/i.test(ua);
}

export function usePwaInstall() {
  const [isInstalled, setIsInstalled] = useState(() => detectStandalone());
  const [deferredPrompt, setDeferredPrompt] = useState(() =>
    typeof window !== 'undefined' ? window.__deferredPwaPrompt || null : null
  );
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [guideMode, setGuideMode] = useState('generic'); // 'ios' | 'inapp' | 'generic'

  const isIOS = detectIOS();
  const isInAppBrowser = detectInAppBrowser();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      window.__deferredPwaPrompt = e;
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      window.__deferredPwaPrompt = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
      setShowGuideModal(false);
    };

    const handleCustomReady = () => {
      if (window.__deferredPwaPrompt) {
        setDeferredPrompt(window.__deferredPwaPrompt);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('sl-pwa-prompt-ready', handleCustomReady);

    const media = window.matchMedia?.('(display-mode: standalone)');
    const handleMediaChange = (e) => {
      if (e.matches) setIsInstalled(true);
    };
    if (media?.addEventListener) {
      media.addEventListener('change', handleMediaChange);
    }

    // Sync if prompt already fired before React mounted
    if (window.__deferredPwaPrompt && !deferredPrompt) {
      setDeferredPrompt(window.__deferredPwaPrompt);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('sl-pwa-prompt-ready', handleCustomReady);
      if (media?.removeEventListener) {
        media.removeEventListener('change', handleMediaChange);
      }
    };
  }, [deferredPrompt]);

  const promptInstall = useCallback(async () => {
    if (isInstalled) return;

    const promptEvent = deferredPrompt || (typeof window !== 'undefined' ? window.__deferredPwaPrompt : null);

    if (promptEvent && typeof promptEvent.prompt === 'function') {
      try {
        promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice?.outcome === 'accepted') {
          window.__deferredPwaPrompt = null;
          setDeferredPrompt(null);
          setIsInstalled(true);
          return;
        }
        window.__deferredPwaPrompt = null;
        setDeferredPrompt(null);
        return;
      } catch {
        // Fall through to helpful modal guide
      }
    }

    if (isIOS) {
      setGuideMode('ios');
    } else if (isInAppBrowser) {
      setGuideMode('inapp');
    } else {
      setGuideMode('generic');
    }
    setShowGuideModal(true);
  }, [deferredPrompt, isInstalled, isIOS, isInAppBrowser]);

  return {
    isInstalled,
    isIOS,
    isInAppBrowser,
    canPromptNative: Boolean(deferredPrompt),
    promptInstall,
    showGuideModal,
    setShowGuideModal,
    guideMode,
  };
}
