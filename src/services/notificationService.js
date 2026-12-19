// Smart Web Notifications Service (High-Risk Priority + Throttled Normal Updates)

const LS_NOTIF_MUTED = 'sl_notif_muted_v1';
const LS_NOTIFIED_IDS = 'sl_notified_ids_v1';
const LS_LAST_LOW_NOTIF_TS = 'sl_last_low_notif_ts';
const LOW_THROTTLE_MS = 30 * 60 * 1000; // 30 minutes for low/moderate info

export function isNotificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission() {
  if (!isNotificationsSupported()) return 'unsupported';
  return Notification.permission; // 'default' | 'granted' | 'denied'
}

export function isNotificationsMuted() {
  return localStorage.getItem(LS_NOTIF_MUTED) === 'true';
}

export function setNotificationsMuted(muted) {
  localStorage.setItem(LS_NOTIF_MUTED, muted ? 'true' : 'false');
}

export async function requestNotificationPermission() {
  if (!isNotificationsSupported()) return 'unsupported';
  const perm = await Notification.requestPermission();
  if (perm === 'granted') {
    setNotificationsMuted(false);
  }
  return perm;
}

function getNotifiedSet() {
  try {
    return new Set(JSON.parse(localStorage.getItem(LS_NOTIFIED_IDS) || '[]'));
  } catch {
    return new Set();
  }
}

function saveNotifiedSet(set) {
  try {
    localStorage.setItem(LS_NOTIFIED_IDS, JSON.stringify([...set].slice(-60)));
  } catch {}
}

export function evaluateAndNotifyAlerts(alerts, userDistrictId, lang = 'si') {
  if (!alerts?.length) return { highRiskBanner: null };

  const highRiskLocal = alerts.find(
    (a) =>
      a.district === userDistrictId &&
      (a.severity === 'critical' || a.severity === 'high')
  );

  if (!isNotificationsSupported() || Notification.permission !== 'granted' || isNotificationsMuted()) {
    return { highRiskBanner: highRiskLocal || null };
  }

  const seen = getNotifiedSet();
  const unseen = alerts.filter((a) => !seen.has(a.id));
  if (!unseen.length) {
    return { highRiskBanner: highRiskLocal || null };
  }

  // Prioritize High/Critical alerts in user's own district
  const urgentLocal = unseen.filter(
    (a) =>
      a.district === userDistrictId &&
      (a.severity === 'critical' || a.severity === 'high')
  );

  if (urgentLocal.length > 0) {
    const top = urgentLocal[0];
    const title = top.title?.[lang] || top.title?.en || 'SL Live Alerts';
    const body = top.summary?.[lang] || top.summary?.en || '';
    try {
      new Notification(`🚨 ${title}`, {
        body: body.slice(0, 140),
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        tag: `urgent-${top.id}`,
        requireInteraction: true,
      });
      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200]);
      }
    } catch {}
    urgentLocal.forEach((a) => seen.add(a.id));
    saveNotifiedSet(seen);
    return { highRiskBanner: top };
  }

  // Low/moderate alerts: quiet & throttled (at most once per 30 mins)
  const lastLow = Number(localStorage.getItem(LS_LAST_LOW_NOTIF_TS) || 0);
  if (Date.now() - lastLow > LOW_THROTTLE_MS) {
    const first = unseen[0];
    const title = first.title?.[lang] || first.title?.en || 'SL Live Alerts';
    try {
      new Notification(title, {
        body: (first.summary?.[lang] || first.summary?.en || '').slice(0, 120),
        icon: '/icons/icon-192.png',
        tag: 'sl-alerts-quiet',
        silent: true,
      });
      localStorage.setItem(LS_LAST_LOW_NOTIF_TS, String(Date.now()));
    } catch {}
  }

  unseen.forEach((a) => seen.add(a.id));
  saveNotifiedSet(seen);
  return { highRiskBanner: highRiskLocal || null };
}
