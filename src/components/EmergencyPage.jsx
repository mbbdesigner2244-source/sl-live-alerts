import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  PhoneCall,
  Search,
  Volume2,
  VolumeX,
  Flashlight,
  Copy,
  Check,
  Share2,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EMERGENCY_CONTACTS } from '../data/emergencyContacts';
import { pickText } from '../i18n/translations';

export default function EmergencyPage() {
  const { t, lang, coords, activeDistrict } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sirenMode, setSirenMode] = useState('off'); // 'off' | 'siren' | 'morse'
  const [flashlight, setFlashlight] = useState(false);
  const [copied, setCopied] = useState(false);

  const audioCtxRef = useRef(null);
  const timerRef = useRef(null);
  const oscRef = useRef(null);

  const stopSiren = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (oscRef.current) {
      try {
        oscRef.current.stop();
      } catch {}
      oscRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {}
      audioCtxRef.current = null;
    }
    setSirenMode('off');
  };

  useEffect(() => {
    try {
      localStorage.setItem('sl_sos_contacts_v1', JSON.stringify(EMERGENCY_CONTACTS));
    } catch {}
  }, []);

  useEffect(() => () => stopSiren(), []);

  // Offline Web Audio oscillating SOS Siren
  const toggleSiren = () => {
    if (sirenMode === 'siren') {
      stopSiren();
      return;
    }
    stopSiren();
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 650;
      gain.gain.value = 0.25;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      let high = false;
      timerRef.current = setInterval(() => {
        high = !high;
        osc.frequency.exponentialRampToValueAtTime(high ? 1150 : 580, ctx.currentTime + 0.35);
      }, 420);

      audioCtxRef.current = ctx;
      oscRef.current = osc;
      setSirenMode('siren');
    } catch {
      setSirenMode('off');
    }
  };

  // Offline Morse Code SOS (... --- ...)
  const toggleMorse = () => {
    if (sirenMode === 'morse') {
      stopSiren();
      return;
    }
    stopSiren();
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const pattern = [1, 0.6, 1, 0.6, 1, 1.4, 3, 0.6, 3, 0.6, 3, 1.4, 1, 0.6, 1, 0.6, 1, 3];
      const unit = 0.14;
      let stopped = false;

      const playCycle = () => {
        if (stopped || !audioCtxRef.current) return;
        let now = ctx.currentTime + 0.05;
        pattern.forEach((len, idx) => {
          const isTone = idx % 2 === 0;
          if (isTone) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = 920;
            gain.gain.value = 0.28;
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + len * unit);
          }
          now += len * unit;
        });
        const totalMs = pattern.reduce((a, b) => a + b, 0) * unit * 1000;
        timerRef.current = setTimeout(playCycle, totalMs + 100);
      };
      setSirenMode('morse');
      playCycle();

      oscRef.current = { stop: () => { stopped = true; } };
    } catch {
      setSirenMode('off');
    }
  };

  const handleCopyGps = async () => {
    const text = `SOS Location: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)} (${pickText(activeDistrict.name, 'en')}) https://maps.google.com/?q=${coords.lat},${coords.lng}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  const handleShareGpsWa = () => {
    const text = encodeURIComponent(
      `🆘 SOS Emergency Location!\nDistrict: ${pickText(activeDistrict.name, 'en')}\nCoords: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}\nhttps://maps.google.com/?q=${coords.lat},${coords.lng}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleImSafeWa = () => {
    const districtName = pickText(activeDistrict.name, lang);
    const text = encodeURIComponent(
      `✅ මම ආරක්ෂිතයි (I'm Safe!)\n📍 ${districtName} (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})\n🗺️ https://maps.google.com/?q=${coords.lat},${coords.lng}\n📡 SL Live Alerts`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EMERGENCY_CONTACTS.filter((c) => {
      if (category !== 'all' && c.category !== category) return false;
      if (!q) return true;
      return [c.number, c.name.si, c.name.en, c.name.ta, c.desc.si, c.desc.en, c.desc.ta]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [search, category]);

  return (
    <>
      {/* Full-Screen White Flashlight Overlay */}
      {flashlight && (
        <button
          onClick={() => setFlashlight(false)}
          className="fixed inset-0 z-[9999] bg-white flex flex-col items-center justify-center text-black cursor-pointer"
          aria-label="Close Flashlight"
        >
          <Flashlight className="w-16 h-16 mb-4 opacity-40" />
          <span className="text-lg font-extrabold opacity-60">{t.emergency.flashlightHint}</span>
        </button>
      )}

      <section className="space-y-5">
        {/* Calm "I'm Safe" GPS WhatsApp Check-In Card */}
        <div className="rounded-3xl bg-emerald-500/10 border border-emerald-500/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-base font-extrabold text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
              <span>✅</span>
              <span>{t.emergency.imSafeTitle}</span>
            </h2>
            <p className="text-xs text-muted">{t.emergency.imSafeSub}</p>
          </div>
          <button
            onClick={handleImSafeWa}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-emerald-600 text-white text-xs sm:text-sm font-extrabold hover:bg-emerald-500 transition-colors shrink-0 shadow-sm"
          >
            <Share2 className="w-4 h-4" />
            <span>{t.emergency.imSafeBtn}</span>
          </button>
        </div>

        {/* Offline SOS Toolkit */}
        <div className="card-border rounded-3xl bg-danger/10 border border-danger/40 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-danger flex items-center gap-2">
                <ShieldAlert className="w-5 h-5" />
                {t.emergency.sosTitle}
              </h2>
              <p className="text-xs text-muted">{t.emergency.subtitle}</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-success/15 text-success border border-success/40">
              ● 100% Offline Ready
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Web Audio Siren */}
            <button
              onClick={toggleSiren}
              className={`flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl font-extrabold text-sm border transition-all ${
                sirenMode === 'siren'
                  ? 'bg-danger text-white border-danger shadow-danger animate-pulse'
                  : 'bg-surface text-danger border-danger/50 hover:bg-danger hover:text-white'
              }`}
            >
              {sirenMode === 'siren' ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              <span>{sirenMode === 'siren' ? t.emergency.sirenStop : t.emergency.sirenStart}</span>
            </button>

            {/* SOS Morse */}
            <button
              onClick={toggleMorse}
              className={`flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl font-extrabold text-sm border transition-all ${
                sirenMode === 'morse'
                  ? 'bg-accent text-white border-accent animate-pulse'
                  : 'bg-surface text-accent border-accent/50 hover:bg-accent hover:text-white'
              }`}
            >
              <Radio className="w-5 h-5" />
              <span>{sirenMode === 'morse' ? t.emergency.sirenStop : t.emergency.morseBtn}</span>
            </button>

            {/* Full-screen White Flashlight */}
            <button
              onClick={() => setFlashlight(true)}
              className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl font-extrabold text-sm bg-white text-black border border-border hover:bg-slate-100 transition-all shadow-sm"
            >
              <Flashlight className="w-5 h-5" />
              <span>{t.emergency.flashlightBtn}</span>
            </button>

            {/* Copy / Share GPS */}
            <div className="flex gap-2">
              <button
                onClick={handleCopyGps}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-3.5 rounded-2xl font-extrabold text-xs bg-surface text-text border border-border hover:border-primary transition-all"
              >
                {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4 text-primary" />}
                <span>{copied ? t.emergency.copied : t.emergency.copyGps}</span>
              </button>
              <button
                onClick={handleShareGpsWa}
                title={t.emergency.shareGpsWa}
                className="px-3.5 py-3.5 rounded-2xl bg-[#25D366] text-black font-extrabold hover:opacity-90 transition-all"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Emergency & Inquiries Directory */}
        <div className="card-border rounded-2xl bg-surface border border-border p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <h3 className="text-base font-extrabold text-text">{t.emergency.title}</h3>
            <div className="relative sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.emergency.searchPlaceholder}
                className="w-full bg-surface-elevated border border-border rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-text placeholder:text-muted focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: t.categories.all },
              { id: 'emergency', label: t.emergency.catEmergency },
              { id: 'utility', label: t.emergency.catUtility },
              { id: 'special', label: t.emergency.catSpecial },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setCategory(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  category === item.id
                    ? 'bg-primary text-primary-fg border-primary'
                    : 'bg-surface-elevated text-muted border-border hover:text-text'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Contact Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="card-border rounded-2xl bg-surface border border-border p-4 flex items-center justify-between gap-3 hover:border-primary/40 transition-colors"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ background: c.color }}
                  />
                  <span className="font-mono text-xl font-black text-text tracking-tight">
                    {c.number}
                  </span>
                </div>
                <div className="font-bold text-sm text-text leading-snug">
                  {pickText(c.name, lang)}
                </div>
                <p className="text-[11px] text-muted leading-snug">
                  {pickText(c.desc, lang)}
                </p>
              </div>

              <a
                href={`tel:${c.number}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-success text-white font-extrabold text-xs shadow-sm hover:opacity-90 active:scale-95 transition-all shrink-0"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{t.emergency.callNow}</span>
              </a>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
