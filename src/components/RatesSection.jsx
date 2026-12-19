import React, { useEffect, useMemo, useState } from 'react';
import {
  Coins,
  Fuel,
  Flame,
  Sparkles,
  CalendarDays,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';

const FX_CACHE_KEY = 'sl_alerts_fx_cache_v1';
const RATES_CACHE_KEY = 'sl_alerts_rates_cache_v1';

const CURRENCIES = [
  { code: 'USD', flag: '🇺🇸', name: { si: 'ඇමෙරිකානු ඩොලර්', en: 'US Dollar', ta: 'அமெரிக்க டாலர்' } },
  { code: 'EUR', flag: '🇪🇺', name: { si: 'යුරෝ', en: 'Euro', ta: 'யூரோ' } },
  { code: 'GBP', flag: '🇬🇧', name: { si: 'බ්‍රිතාන්‍ය පවුම්', en: 'British Pound', ta: 'பிரித்தானிய பவுண்ட்' } },
  { code: 'AUD', flag: '🇦🇺', name: { si: 'ඕස්ට්‍රේලියානු ඩොලර්', en: 'Australian Dollar', ta: 'ஆஸ்திரேலிய டாலர்' } },
  { code: 'SAR', flag: '🇸🇦', name: { si: 'සවුදි රියාල්', en: 'Saudi Riyal', ta: 'சவுதி ரியால்' } },
];

const FALLBACK_RATES = {
  lastUpdated: '2026-12-20',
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
    { id: 'litro2', price: 'Rs. 815', name: { si: 'Litro 2.3 kg', en: 'Litro 2.3 kg', ta: 'Litro 2.3 kg' } },
    { id: 'laugfs12', price: 'Rs. 5,995', name: { si: 'LAUGFS 12.5 kg', en: 'LAUGFS 12.5 kg', ta: 'LAUGFS 12.5 kg' } },
    { id: 'laugfs5', price: 'Rs. 2,398', name: { si: 'LAUGFS 5.0 kg', en: 'LAUGFS 5.0 kg', ta: 'LAUGFS 5.0 kg' } },
    { id: 'laugfs2', price: 'Rs. 959', name: { si: 'LAUGFS 2.0 kg', en: 'LAUGFS 2.0 kg', ta: 'LAUGFS 2.0 kg' } },
  ],
  gold: [
    { id: 'g24', price: 'Rs. 346,000', name: { si: 'කැරට් 24 රන් (24K)', en: '24K Gold (8g)', ta: '24K தங்கம் (8g)' } },
    { id: 'g22', price: 'Rs. 318,304', name: { si: 'කැරට් 22 රන් (22K)', en: '22K Gold (8g)', ta: '22K தங்கம் (8g)' } },
  ],
};

// Upcoming Sri Lanka Poya & Public/Bank Holidays (2026–2027)
const SL_HOLIDAYS = [
  { date: '2026-12-23', isPoya: true, name: { si: 'උඳුවප් පුර පසළොස්වක පෝය', en: 'Unduvap Full Moon Poya Day', ta: 'உந்துவப் பௌர்ணமி' } },
  { date: '2026-12-25', isPoya: false, name: { si: 'නත්තල් දිනය', en: 'Christmas Day', ta: 'நத்தார் தினம்' } },
  { date: '2027-01-15', isPoya: false, name: { si: 'තෛපොංගල් දිනය', en: 'Tamil Thai Pongal Day', ta: 'தைப்பொங்கல் தினம்' } },
  { date: '2027-01-22', isPoya: true, name: { si: 'දුරුතු පුර පසළොස්වක පෝය', en: 'Duruthu Full Moon Poya Day', ta: 'துருது பௌர்ணமி' } },
  { date: '2027-02-04', isPoya: false, name: { si: 'ජාතික නිදහස් දිනය', en: 'Independence Day', ta: 'சுதந்திர தினம்' } },
  { date: '2027-02-20', isPoya: true, name: { si: 'නවම් පුර පසළොස්වක පෝය', en: 'Navam Full Moon Poya Day', ta: 'நவம் பௌர்ணமி' } },
  { date: '2027-03-22', isPoya: true, name: { si: 'මැදින් පුර පසළොස්වක පෝය', en: 'Medin Full Moon Poya Day', ta: 'மெதின் பௌர்ணமி' } },
  { date: '2027-04-13', isPoya: false, name: { si: 'සිංහල හා දෙමළ අලුත් අවුරුදු පෙර දිනය', en: 'Sinhala & Tamil New Year Eve', ta: 'தமிழ் சிங்கள புத்தாண்டு முன் தினம்' } },
  { date: '2027-04-14', isPoya: false, name: { si: 'සිංහල හා දෙමළ අලුත් අවුරුදු දිනය', en: 'Sinhala & Tamil New Year Day', ta: 'தமிழ் சிங்கள புத்தாண்டு தினம்' } },
  { date: '2027-04-20', isPoya: true, name: { si: 'බක් පුර පසළොස්වක පෝය', en: 'Bak Full Moon Poya Day', ta: 'பக் பௌர்ணமி' } },
];

// Traditional Rahu Kalaya (0 = Sunday ... 6 = Saturday)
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
  const [fxRates, setFxRates] = useState(() => {
    try {
      const cached = localStorage.getItem(FX_CACHE_KEY);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [fxLoading, setFxLoading] = useState(false);

  const [ratesData, setRatesData] = useState(() => {
    try {
      const cached = localStorage.getItem(RATES_CACHE_KEY);
      return cached ? JSON.parse(cached) : FALLBACK_RATES;
    } catch {
      return FALLBACK_RATES;
    }
  });

  const loadFx = async () => {
    setFxLoading(true);
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD');
      if (!res.ok) throw new Error('FX fetch failed');
      const data = await res.json();
      const lkrPerUsd = data?.rates?.LKR;
      if (lkrPerUsd) {
        const computed = {
          updatedAt: new Date().toISOString(),
          values: {
            USD: lkrPerUsd,
            EUR: lkrPerUsd / (data.rates.EUR || 0.92),
            GBP: lkrPerUsd / (data.rates.GBP || 0.79),
            AUD: lkrPerUsd / (data.rates.AUD || 1.54),
            SAR: lkrPerUsd / (data.rates.SAR || 3.75),
          },
        };
        setFxRates(computed);
        try {
          localStorage.setItem(FX_CACHE_KEY, JSON.stringify(computed));
        } catch {}
      }
    } catch {
      // keep cached
    } finally {
      setFxLoading(false);
    }
  };

  const loadRatesJson = async () => {
    try {
      const res = await fetch(`/data/rates.json?t=${Math.floor(Date.now() / 60000)}`);
      if (!res.ok) throw new Error('Rates JSON fetch failed');
      const data = await res.json();
      if (data?.fuel && data?.gas && data?.gold) {
        setRatesData(data);
        try {
          localStorage.setItem(RATES_CACHE_KEY, JSON.stringify(data));
        } catch {}
      }
    } catch {
      // keep cached/fallback
    }
  };

  useEffect(() => {
    loadFx();
    loadRatesJson();
  }, []);

  const upcoming = useMemo(() => {
    const withDiff = SL_HOLIDAYS.map((h) => ({ ...h, daysLeft: getDaysUntil(h.date) }))
      .filter((h) => h.daysLeft >= 0)
      .sort((a, b) => a.daysLeft - b.daysLeft);

    return {
      nextPoya: withDiff.find((h) => h.isPoya) || null,
      nextHoliday: withDiff[0] || null,
    };
  }, []);

  const todayRahu = RAHU_KALAYA[new Date().getDay()];

  const formatCountdown = (days) => {
    if (days === 0) return t.rates.todayLabel;
    return t.rates.daysLeft.replace('{d}', days);
  };

  return (
    <section className="space-y-5">
      {/* Live Exchange Rates */}
      <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-text flex items-center gap-2">
              <Coins className="w-5 h-5 text-primary" />
              {t.rates.fxTitle}
            </h2>
            <p className="text-xs text-muted">{t.rates.fxSub}</p>
          </div>
          <button
            onClick={() => {
              loadFx();
              loadRatesJson();
            }}
            disabled={fxLoading}
            className="p-2 rounded-xl bg-surface-elevated border border-border text-muted hover:text-primary transition-colors"
            title={t.refresh}
          >
            <RefreshCw className={`w-4 h-4 ${fxLoading ? 'animate-spin text-primary' : ''}`} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {CURRENCIES.map((c) => {
            const val = fxRates?.values?.[c.code];
            return (
              <div
                key={c.code}
                className="rounded-2xl bg-surface-elevated border border-border/80 p-3 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-text">
                    {c.flag} {c.code}
                  </span>
                  <span className="text-[10px] font-bold text-primary">LKR</span>
                </div>
                <div className="font-mono text-lg font-black text-text">
                  {val ? `Rs. ${val.toFixed(2)}` : '—'}
                </div>
                <div className="text-[10px] text-muted truncate">{pickText(c.name, lang)}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Holidays Countdown & Today's Rahu Kalaya */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {upcoming.nextPoya && (
          <div className="rounded-3xl bg-surface border border-border p-4 shadow-sm space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-primary">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4" />
                {t.rates.nextPoya}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-primary/12 text-primary text-[11px] font-extrabold">
                {formatCountdown(upcoming.nextPoya.daysLeft)}
              </span>
            </div>
            <div className="text-sm font-extrabold text-text">
              {pickText(upcoming.nextPoya.name, lang)}
            </div>
            <div className="font-mono text-xs text-muted">{upcoming.nextPoya.date}</div>
          </div>
        )}

        {upcoming.nextHoliday && (
          <div className="rounded-3xl bg-surface border border-border p-4 shadow-sm space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-accent">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4" />
                {t.rates.nextHoliday}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-accent/12 text-accent text-[11px] font-extrabold">
                {formatCountdown(upcoming.nextHoliday.daysLeft)}
              </span>
            </div>
            <div className="text-sm font-extrabold text-text">
              {pickText(upcoming.nextHoliday.name, lang)}
            </div>
            <div className="font-mono text-xs text-muted">{upcoming.nextHoliday.date}</div>
          </div>
        )}

        <div className="rounded-3xl bg-surface border border-border p-4 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {t.rates.rahuTitle}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/12 text-[11px] font-extrabold">
              {pickText(todayRahu.day, lang)}
            </span>
          </div>
          <div className="font-mono text-lg font-black text-text pt-0.5">
            {todayRahu.time}
          </div>
        </div>
      </div>

      {/* Fuel, Gas & Gold Grid (Loaded from public/data/rates.json) */}
      <div className="space-y-2">
        <div className="flex items-center justify-end px-1">
          <span className="text-[11px] font-mono text-muted">
            {t.rates.ratesUpdated}: <strong className="text-text">{ratesData.lastUpdated}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Fuel */}
          <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold text-text flex items-center gap-2">
              <Fuel className="w-4 h-4 text-primary" />
              {t.rates.fuelTitle}
            </h3>
            <div className="space-y-2">
              {(ratesData.fuel || []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-surface-elevated border border-border/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-text truncate">{pickText(item.name, lang)}</div>
                    <div className="text-[10px] text-muted">{t.rates.perLiter}</div>
                  </div>
                  <span className="font-mono text-sm font-black text-primary shrink-0">{item.price}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Gas */}
          <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold text-text flex items-center gap-2">
              <Flame className="w-4 h-4 text-accent" />
              {t.rates.gasTitle}
            </h3>
            <div className="space-y-2">
              {(ratesData.gas || []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-surface-elevated border border-border/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-text truncate">{pickText(item.name, lang)}</div>
                    <div className="text-[10px] text-muted">{t.rates.perUnit}</div>
                  </div>
                  <span className="font-mono text-sm font-black text-accent shrink-0">{item.price}</span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-muted pt-1 leading-relaxed">{t.rates.gasNote}</p>
          </div>

          {/* Gold */}
          <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold text-text flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              {t.rates.goldTitle}
            </h3>
            <div className="space-y-2">
              {(ratesData.gold || []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-surface-elevated border border-border/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-text truncate">{pickText(item.name, lang)}</div>
                    <div className="text-[10px] text-muted">{t.rates.sovereign}</div>
                  </div>
                  <span className="font-mono text-sm font-black text-amber-600 dark:text-amber-400 shrink-0">
                    {item.price}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-muted pt-1 leading-relaxed">{t.rates.referenceNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
