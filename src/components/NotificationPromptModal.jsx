import React, { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { sendConfirmationNotification } from '../utils/liveNotifier';

const DISMISS_KEY = 'sl_notif_prompt_dismissed_v1';

export default function NotificationPromptModal() {
  const { lang } = useApp();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'default') return;
    try {
      if (localStorage.getItem(DISMISS_KEY) === '1') return;
    } catch {}
    const timer = setTimeout(() => setOpen(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (!open) return null;

  const handleAllow = async () => {
    setOpen(false);
    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        sendConfirmationNotification(lang);
      }
    } catch {}
  };

  const handleLater = () => {
    setOpen(false);
    try { localStorage.setItem(DISMISS_KEY, '1'); } catch {}
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-4">
      <div className="bg-surface border border-border rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-text leading-snug">
                {lang === 'en'
                  ? '🔔 Enable Live Alerts & Breaking News'
                  : lang === 'ta'
                  ? '🔔 நேரலை எச்சரிக்கைகள் & செய்திகள்'
                  : '🔔 සජීවී අනතුරු ඇඟවීම් සහ ක්ෂණික පුවත් සක්‍රිය කරන්න'}
              </h3>
            </div>
          </div>
          <button onClick={handleLater} className="p-1.5 rounded-xl text-muted hover:text-text">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-muted leading-relaxed">
          {lang === 'en'
            ? 'Get instant alerts for Sri Lanka flood & weather warnings, breaking news, live cricket results, and USD/fuel/gas rate changes.'
            : lang === 'ta'
            ? 'வெள்ள/வானிலை எச்சரிக்கைகள், முக்கிய செய்திகள், கிரிக்கெட் முடிவுகள் மற்றும் விலை மாற்றங்களை உடனுக்குடன் பெறுங்கள்.'
            : 'හදිසි කාලගුණ / ගංවතුර / වාන් දමන ජලාශ අනතුරු ඇඟවීම්, Breaking News, සජීවී ක්‍රිකට් ප්‍රතිඵල, සහ ඩොලර් / ඉන්ධන / ගෑස් මිල වෙනස්වීම් ක්ෂණිකව දැනගන්න.'}
        </p>

        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={handleAllow}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-primary text-primary-fg text-xs font-extrabold hover:opacity-90"
          >
            <Bell className="w-4 h-4" />
            <span>
              {lang === 'en' ? 'Allow Notifications' : lang === 'ta' ? 'அனுமதி கொடுங்கள்' : 'අවසර දෙන්න (Allow Notifications)'}
            </span>
          </button>
          <button
            onClick={handleLater}
            className="px-4 py-2.5 rounded-2xl bg-surface-elevated border border-border text-xs font-bold text-muted hover:text-text"
          >
            {lang === 'en' ? 'Later' : lang === 'ta' ? 'பின்னர்' : 'පසුව (Later)'}
          </button>
        </div>
      </div>
    </div>
  );
}
