// Automatic Real-Time OS Notification Dispatcher (Deduplicated via localStorage + tag)
// Also includes optional OneSignal Web Push SDK hook when VITE_ONESIGNAL_APP_ID is configured.

const SEEN_NEWS_KEY = 'sl_seen_news_ids_v1';
const SEEN_CRICKET_KEY = 'sl_seen_cricket_state_v1';
const SEEN_WATER_KEY = 'sl_seen_water_spilling_v1';

function canNotify() {
  return typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted';
}

function sendOsNotification(title, body, { tag, requireInteraction = false, url } = {}) {
  if (!canNotify()) return;
  try {
    const n = new Notification(title, {
      body,
      tag,
      requireInteraction,
      icon: '/icon-192.png',
    });
    if (url) {
      n.onclick = () => {
        window.focus();
        window.open(url, '_blank', 'noopener,noreferrer');
      };
    }
  } catch {}
}

export function sendConfirmationNotification(lang = 'si') {
  const title =
    lang === 'en'
      ? '✅ SL Live Alerts Enabled!'
      : lang === 'ta'
      ? '✅ SL Live Alerts இயக்கப்பட்டது!'
      : '✅ SL Live Alerts සජීවී දැනුම්දීම් සක්‍රියයි!';
  const body =
    lang === 'en'
      ? 'You will receive live flood warnings, breaking news, cricket results & rate changes.'
      : 'හදිසි කාලගුණ/ගංවතුර අනතුරු ඇඟවීම්, Breaking News, ක්‍රිකට් සහ මිල වෙනස්වීම් ක්ෂණිකව ලැබේ.';
  sendOsNotification(title, body, { tag: 'sl-welcome-notif' });
}

export function notifyBreakingNews(items = [], lang = 'si') {
  if (!canNotify() || !items.length) return;
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem(SEEN_NEWS_KEY) || '[]'); } catch {}
  const seenSet = new Set(seen);

  // First run: seed seen IDs silently without spamming user
  if (seenSet.size === 0) {
    try { localStorage.setItem(SEEN_NEWS_KEY, JSON.stringify(items.slice(0, 40).map((x) => x.id))); } catch {}
    return;
  }

  const newest = items.find((x) => x?.id && !seenSet.has(x.id));
  if (newest) {
    const title = newest.title?.[lang] || newest.title?.si || newest.title?.en || '';
    if (title) {
      sendOsNotification(`⚡ Breaking News • ${newest.source}`, title, {
        tag: `news-${newest.id}`,
        url: newest.link,
      });
    }
    const merged = [newest.id, ...seen].slice(0, 80);
    try { localStorage.setItem(SEEN_NEWS_KEY, JSON.stringify(merged)); } catch {}
  }
}

export function notifyCricketAlerts(matches = [], lang = 'si') {
  if (!canNotify() || !matches.length) return;
  let prevMap = {};
  try { prevMap = JSON.parse(localStorage.getItem(SEEN_CRICKET_KEY) || '{}'); } catch {}
  const isFirst = Object.keys(prevMap).length === 0;
  const nextMap = {};

  for (const m of matches.slice(0, 5)) {
    const sig = `${m.state}|${m.scoreA}|${m.scoreB}`;
    nextMap[m.id] = sig;
    if (isFirst) continue;
    const prev = prevMap[m.id];
    if (prev && prev !== sig) {
      const [prevState] = prev.split('|');
      if (prevState === 'in' && m.state === 'post') {
        sendOsNotification(
          `🏆 ${m.teamA} vs ${m.teamB}`,
          m.bottomText?.[lang] || m.status || 'Match Result',
          { tag: `cricket-res-${m.id}`, url: m.matchUrl || m.link }
        );
      }
    }
  }
  try { localStorage.setItem(SEEN_CRICKET_KEY, JSON.stringify(nextMap)); } catch {}
}

export function notifyWaterWarning(waterData, lang = 'si') {
  if (!canNotify() || !waterData?.counts) return;
  const spilling = Number(waterData.counts.spilling || 0);
  const alertSt = Number(waterData.counts.alertStations || 0);
  let prev = null;
  try { prev = JSON.parse(localStorage.getItem(SEEN_WATER_KEY) || 'null'); } catch {}
  try { localStorage.setItem(SEEN_WATER_KEY, JSON.stringify({ spilling, alertSt })); } catch {}
  if (!prev) return;

  if (alertSt > prev.alertSt || spilling > prev.spilling) {
    const title = lang === 'en' ? '⚠️ Sri Lanka Flood / Reservoir Alert' : '⚠️ හදිසි ජල මට්ටම් අනතුරු ඇඟවීම';
    const body =
      lang === 'en'
        ? `Spilling reservoirs: ${spilling} | Alert river gauges: ${alertSt} (waterlevels.lk)`
        : `වාන් දමන ජලාශ: ${spilling} | අවදානම් ගංගා මිනුම්: ${alertSt} (වාරිමාර්ග දෙපාර්තමේන්තුව)`;
    sendOsNotification(title, body, { tag: `water-alert-${spilling}-${alertSt}`, requireInteraction: true });
  }
}

// Optional OneSignal Web Push hook (auto-loads only when VITE_ONESIGNAL_APP_ID env is set)
export function initOneSignalIfConfigured() {
  if (typeof window === 'undefined') return;
  const appId = import.meta.env.VITE_ONESIGNAL_APP_ID;
  if (!appId || window.__slOneSignalInit) return;
  window.__slOneSignalInit = true;
  const script = document.createElement('script');
  script.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
  script.defer = true;
  document.head.appendChild(script);
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(async function (OneSignal) {
    await OneSignal.init({ appId });
  });
}
