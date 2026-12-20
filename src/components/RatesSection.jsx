import React, { useEffect, useMemo, useState } from 'react';
import {
  Coins,
  Fuel,
  Flame,
  Sparkles,
  CalendarDays,
  Clock,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';

const FX_CACHE_KEY = 'sl_alerts_fx_cache_v2';
const RATES_CACHE_KEY = 'sl_alerts_rates_cache_v2';

const CURRENCIES = [
  { code: 'USD', flag: '🇺🇸', name: { si: 'ඇමෙරිකානු ඩොලර්', en: 'US Dollar', ta: 'அமெரிக்க டாலர்' } },
  { code: 'EUR', flag: '🇪🇺', name: { si: 'යුරෝ', en: 'Euro', ta: 'யூரோ' } },
  { code: 'GBP', flag: '🇬🇧', name: { si: 'බ්‍රිතාන්‍ය පවුම්', en: 'British Pound', ta: 'பிரித்தானிய பவுண்ட்' } },
  { code: 'AUD', flag: '🇦🇺', name: { si: 'ඕස්ට්‍රේලියානු ඩොලර්', en: 'Australian Dollar', ta: 'ஆஸ்திரேலிய டாலர்' } },
  { code: 'SAR', flag: '🇸🇦', name: { si: 'සවුදි රියාල්', en: 'Saudi Riyal', ta: 'சவுதி ரியால்' } },
  { code: 'AED', flag: '🇦🇪', name: { si: 'UAE ඩිරාම්', en: 'UAE Dirham', ta: 'UAE திர்ஹாம்' } },
  { code: 'KWD', flag: '🇰🇼', name: { si: 'කුවේට් ඩිනාර්', en: 'Kuwaiti Dinar', ta: 'குவைத் தினார்' } },
  { code: 'QAR', flag: '🇶🇦', name: { si: 'කටාර් රියාල්', en: 'Qatari Riyal', ta: 'கத்தார் ரியால்' } },
];

const FALLBACK_RATES = {
  updatedAt: '2026-12-20',
  fuel: [
    { id: 'p92', price: 'Rs. 394.00', name: { si: 'පෙට්‍රල් 92 (Octane 92)', en: 'Petrol 92 Octane', ta: 'பெட்ரோல் 92' } },
    { id: 'p95', price: 'Rs. 490.00', name: { si: 'පෙට්‍රල් 95 (Euro 4)', en: 'Petrol 95 Octane (Euro 4)', ta: 'பெட்ரோல் 95 (Euro 4)' } },
    { id: 'ad', price: 'Rs. 397.00', name: { si: 'ඔටෝ ඩීසල් (Auto Diesel)', en: 'Auto Diesel', ta: 'ஆட்டோ டீசல்' } },
    { id: 'sd', price: 'Rs. 543.00', name: { si: 'සුපර් ඩීසල් (Super Diesel)', en: 'Super Diesel', ta: 'சூப்பர் டீசல்' } },
    { id: 'ker', price: 'Rs. 285.00', name: { si: 'භූමිතෙල් (Kerosene)', en: 'Kerosene', ta: 'மண்ணெண்ணெய்' } },
  ],
  gas: [
    { id: 'litro12', price: 'Rs. 4,365', name: { si: 'Litro 12.5 kg', en: 'Litro 12.5 kg', ta: 'Litro 12.5 kg' } },
    { id: 'litro5', price: 'Rs. 1,750', name: { si: 'Litro 5.0 kg', en: 'Litro 5.0 kg', ta: 'Litro 5.0 kg' } },
    { id: 'laugfs12', price: 'Rs. 5,995', name: { si: 'LAUGFS 12.5 kg', en: 'LAUGFS 12.5 kg', ta: 'LAUGFS 12.5 kg' } },
  ],
  gold: null,
  sources: null,
};

const SL_HOLIDAYS = [
  { date: '2026-12-23', isPoya: true, name: { si: 'උඳුවප් පුර පසළොස්වක පෝය', en: 'Unduvap Full Moon Poya Day', ta: 'உந்துவப் பௌர்ணமி' } },
  { date: '2026-12-25', isPoya: false, name: { si: 'නත්තල් දිනය', en: 'Christmas Day', ta: 'நத்தார் தினம்' } },
  { date: '2027-01-15', isPoya: false, name: { si: 'තෛපොංගල් දිනය', en: 'Tamil Thai Pongal Day', ta: 'தைப்பொங்கல் தினம்' } },
  { date: '2027-01-22', isPoya: true, name: { si: 'දුරුතු පුර පසළොස්වක පෝය', en: 'Duruthu Full Moon Poya Day', ta: 'துருது பௌர்ணமி' } },
];

const RAHU_KALAYA = [
  { day: { si: 'ඉරිදා', en: 'Sunday', ta: 'ஞாயிறு' }, time: '04:30 PM – 06:00 PM' },
  { day: { si: 'සඳුදා', en: 'Monday', ta: 'திங்கள்' }, time: '07:30 AM – 09:00 AM' },
  { day: { si: 'අඟහරුවාදා', en: 'Tuesday', ta: 'செவ்வாய்' }, time: '03:00 PM – 04:30 PM' },
  { day: { si: 'බදාදා', en: 'Wednesday', ta: 'புதன்' }, time: '12:00 PM – 01:30 PM' },
  { day: { si: 'බ්‍රහස්පතින්දා', en: 'Thursday', ta: 'வியாழன்' }, time: '01:30 PM – 03:00 PM' },
  { day: { si: 'සිකුරාදා', en: 'Friday', ta: 'வெள்ளி' }, time: '10:30 AM – 12:00 PM' },
  { day: { si: 'සෙනසුරාදා', en: 'Saturday', ta: 'சனி' }, time: '09:00 AM – 10:30 AM' },
];

function getDaysUntil(dateStr) {
  const today = new Date();
  const localMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const [ty, tm, td] = dateStr.split('-').map(Number);
  const targetMidnight = new Date(ty, tm - 1, td).getTime();
  return Math.round((targetMidnight - localMidnight) / (1000 * 60 * 60 * 24));
}

export default function RatesSection() {
  const { t, lang } = useApp();
  const [fx, setFx] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(FX_CACHE_KEY) || '{}');
    } catch {
      return {};
    }
  });
  const [rates, setRates] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(RATES_CACHE_KEY) || 'null') || FALLBACK_RATES;
    } catch {
      return FALLBACK_RATES;
    }
  });
  const [loading, setLoading] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      // Primary: Cloudflare Pages /api/rates (Live FX + Live Gold + AI Fuel/Gas)
      const apiRes = await fetch(`/api/rates?t=${Math.floor(Date.now() / 600000)}`);
      if (apiRes.ok) {
        const ct = apiRes.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          const data = await apiRes.json();
          if (data?.fx && Object.keys(data.fx).length > 0) {
            setFx(data.fx);
            try { localStorage.setItem(FX_CACHE_KEY, JSON.stringify(data.fx)); } catch {}
          }
          setRates({
            updatedAt: data.updatedAt || '2026-12-20',
            fuel: data.fuel || FALLBACK_RATES.fuel,
            gas: data.gas || FALLBACK_RATES.gas,
            gold: data.gold || null,
            sources: data.sources || null,
          });
          try { localStorage.setItem(RATES_CACHE_KEY, JSON.stringify(data)); } catch {}
          setLoading(false);
          return;
        }
      }
    } catch {}

    // Local dev fallback: direct open.er-api.com + /data/rates.json
    try {
      const fxRes = await fetch('https://open.er-api.com/v6/latest/USD');
      if (fxRes.ok) {
        const d = await fxRes.json();
        const lkr = d?.rates?.LKR;
        if (lkr) {
          const computed = {};
          for (const c of CURRENCIES) {
            if (d.rates[c.code]) computed[c.code] = Number((lkr / d.rates[c.code]).toFixed(2));
          }
          setFx(computed);
          try { localStorage.setItem(FX_CACHE_KEY, JSON.stringify(computed)); } catch {}
        }
      }
    } catch {}

    try {
      const rRes = await fetch(`/data/rates.json?t=${Math.floor(Date.now() / 60000)}`);
      if (rRes.ok) {
        const rd = await rRes.json();
        setRates({
          updatedAt: rd.lastUpdated || '2026-12-20',
          fuel: rd.fuel || FALLBACK_RATES.fuel,
          gas: rd.gas || FALLBACK_RATES.gas,
          gold: null,
          sources: null,
        });
      }
    } catch {}

    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const upcoming = useMemo(() => {
    const list = SL_HOLIDAYS.map((h) => ({ ...h, daysLeft: getDaysUntil(h.date) }))
      .filter((h) => h.daysLeft >= 0)
      .sort((a, b) => a.daysLeft - b.daysLeft);
    return { nextPoya: list.find((h) => h.isPoya) || null, nextHoliday: list[0] || null };
  }, []);

  const todayRahu = RAHU_KALAYA[new Date().getDay()];

  return (
    <section className="space-y-5">
      {/* Live 8-Currency Exchange Rates */}
      <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-text flex items-center gap-2">
              <Coins className="w-5 h-5 text-primary" />
              {t.rates.fxTitle}
            </h2>
            <p className="text-xs text-muted">{t.rates.fxSub} • {rates.updatedAt}</p>
          </div>
          <button
            onClick={loadAll}
            disabled={loading}
            className="p-2 rounded-xl bg-surface-elevated border border-border text-muted hover:text-primary"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-primary' : ''}`} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {CURRENCIES.map((c) => (
            <div key={c.code} className="rounded-2xl bg-surface-elevated border border-border/80 p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-text">{c.flag} {c.code}</span>
                <span className="text-[10px] font-bold text-primary">LKR</span>
              </div>
              <div className="font-mono text-base sm:text-lg font-black text-text">
                {fx?.[c.code] ? `Rs. ${Number(fx[c.code]).toFixed(2)}` : '—'}
              </div>
              <div className="text-[10px] text-muted truncate">{pickText(c.name, lang)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Poya / Holiday & Rahu */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {upcoming.nextPoya && (
          <div className="rounded-3xl bg-surface border border-border p-4 space-y-1.5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-primary">
              <span className="flex items-center gap-1.5"><CalendarDays className="w-4 h-4" />{t.rates.nextPoya}</span>
              <span className="px-2 py-0.5 rounded-full bg-primary/12 text-[11px] font-extrabold">
                {upcoming.nextPoya.daysLeft === 0 ? t.rates.todayLabel : t.rates.daysLeft.replace('{d}', upcoming.nextPoya.daysLeft)}
              </span>
            </div>
            <div className="text-sm font-extrabold text-text">{pickText(upcoming.nextPoya.name, lang)}</div>
            <div className="font-mono text-xs text-muted">{upcoming.nextPoya.date}</div>
          </div>
        )}
        {upcoming.nextHoliday && (
          <div className="rounded-3xl bg-surface border border-border p-4 space-y-1.5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-accent">
              <span className="flex items-center gap-1.5"><CalendarDays className="w-4 h-4" />{t.rates.nextHoliday}</span>
              <span className="px-2 py-0.5 rounded-full bg-accent/12 text-[11px] font-extrabold">
                {upcoming.nextHoliday.daysLeft === 0 ? t.rates.todayLabel : t.rates.daysLeft.replace('{d}', upcoming.nextHoliday.daysLeft)}
              </span>
            </div>
            <div className="text-sm font-extrabold text-text">{pickText(upcoming.nextHoliday.name, lang)}</div>
            <div className="font-mono text-xs text-muted">{upcoming.nextHoliday.date}</div>
          </div>
        )}
        <div className="rounded-3xl bg-surface border border-border p-4 space-y-1.5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400">
            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{t.rates.rahuTitle}</span>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/12 text-[11px] font-extrabold">{pickText(todayRahu.day, lang)}</span>
          </div>
          <div className="font-mono text-lg font-black text-text">{todayRahu.time}</div>
        </div>
      </div>

      {/* Fuel, Gas & Live Gold Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Fuel */}
        <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-extrabold text-text flex items-center gap-2">
            <Fuel className="w-4 h-4 text-primary" />{t.rates.fuelTitle}
          </h3>
          <div className="space-y-2">
            {(rates.fuel || []).map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-2xl bg-surface-elevated border border-border/70 px-3.5 py-2.5">
                <div className="text-xs font-bold text-text truncate">{pickText(item.name, lang)}</div>
                <span className="font-mono text-sm font-black text-primary shrink-0">{item.price}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[10px] text-muted pt-1">
            <span>Updated: {rates.updatedAt}</span>
            {rates.sources?.fuelNews?.link && (
              <a href={rates.sources.fuelNews.link} target="_blank" rel="noopener noreferrer" className="text-primary font-bold inline-flex items-center gap-0.5 hover:underline">
                Source <ExternalLink className="w-2.5 h-2.5" />
              </a>
            )}
          </div>
        </div>

        {/* Gas */}
        <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-extrabold text-text flex items-center gap-2">
            <Flame className="w-4 h-4 text-accent" />{t.rates.gasTitle}
          </h3>
          <div className="space-y-2">
            {(rates.gas || []).map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-2xl bg-surface-elevated border border-border/70 px-3.5 py-2.5">
                <div className="text-xs font-bold text-text truncate">{pickText(item.name, lang)}</div>
                <span className="font-mono text-sm font-black text-accent shrink-0">{item.price}</span>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-muted leading-relaxed">{t.rates.gasNote}</p>
          <div className="flex items-center justify-between text-[10px] text-muted">
            <span>Updated: {rates.updatedAt}</span>
            {rates.sources?.gasNews?.link && (
              <a href={rates.sources.gasNews.link} target="_blank" rel="noopener noreferrer" className="text-primary font-bold inline-flex items-center gap-0.5 hover:underline">
                Source <ExternalLink className="w-2.5 h-2.5" />
              </a>
            )}
          </div>
        </div>

        {/* Live Gold */}
        <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-extrabold text-text flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />{t.rates.goldTitle}
          </h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-2xl bg-surface-elevated border border-border/70 px-3.5 py-2.5">
              <div><div className="text-xs font-bold text-text">24K Gold (8g පවුම)</div><div className="text-[10px] text-muted">1g: {rates.gold?.k24_1g || 'Rs. 43,250'}</div></div>
              <span className="font-mono text-sm font-black text-amber-600 dark:text-amber-400">{rates.gold?.k24_8g || 'Rs. 346,000'}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-surface-elevated border border-border/70 px-3.5 py-2.5">
              <div><div className="text-xs font-bold text-text">22K Gold (8g පවුම)</div><div className="text-[10px] text-muted">1g: {rates.gold?.k22_1g || 'Rs. 39,788'}</div></div>
              <span className="font-mono text-sm font-black text-amber-600 dark:text-amber-400">{rates.gold?.k22_8g || 'Rs. 318,304'}</span>
            </div>
          </div>
          <p className="text-[10px] text-muted pt-1 leading-relaxed">
            {lang === 'si' ? 'ජාත්‍යන්තර වෙළඳපොළ අගය අනුව (goldprice.org Live)' : 'Based on live international market rate (goldprice.org)'}
          </p>
        </div>
      </div>
    </section>
  );
}
