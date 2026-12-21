import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  Coins,
  Zap,
  Sprout,
  CalendarDays,
  Ticket,
  TrainFront,
  Droplet,
  Droplets,
  ClipboardCheck,
  Calculator,
  Hospital,
  Fuel,
  FileText,
  UtensilsCrossed,
  Trophy,
  ArrowLeft,
  AlertTriangle,
  Share2,
  CheckCircle2,
  Sparkles,
  Send,
  Landmark,
  Receipt,
  Car,
  Gem,
  Languages,
  FileSignature,
  ReceiptText,
  Camera,
  ImageDown,
  IdCard,
  Mail,
  Ruler,
  Cake,
  QrCode,
  GraduationCap,
  Search,
  X,
  PhoneCall,
  Tv,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { SRI_LANKA_DISTRICTS } from '../data/sriLankaDistricts';
import { SERVICE_CATEGORIES, SERVICES_META } from '../data/servicesCatalog';
import RatesSection from './RatesSection';
import MultiSportsHub from './MultiSportsHub';
import CalculatorTool from './services/CalculatorTool';
import WaterBillTool from './services/WaterBillTool';
import HolidayCalendarTool from './services/HolidayCalendarTool';
import HealthFacilitiesTool from './services/HealthFacilitiesTool';
import NearbyStationsMapTool from './services/NearbyStationsMapTool';
import RecipesHubTool from './services/RecipesHubTool';

const CvBuilderTool = lazy(() => import('./services/CvBuilderTool'));
const GovFormsHubTool = lazy(() => import('./services/GovFormsHubTool'));
const CebBill2026Tool = lazy(() => import('./services/CebBill2026Tool'));
const SalaryTaxTool = lazy(() => import('./services/SalaryTaxTool'));
const LeasingCalcTool = lazy(() => import('./services/LeasingCalcTool'));
const FuelTripTool = lazy(() => import('./services/FuelTripTool'));
const GoldPawumTool = lazy(() => import('./services/GoldPawumTool'));
const SinglishTool = lazy(() => import('./services/SinglishTool'));
const OfficialLetterTool = lazy(() => import('./services/OfficialLetterTool'));
const InvoiceMakerTool = lazy(() => import('./services/InvoiceMakerTool'));
const IdPhotoMakerTool = lazy(() => import('./services/IdPhotoMakerTool'));
const ImageOptimizerTool = lazy(() => import('./services/ImageOptimizerTool'));
const NicDecoderTool = lazy(() => import('./services/NicDecoderTool'));
const PostalCodeTool = lazy(() => import('./services/PostalCodeTool'));
const LandStampTool = lazy(() => import('./services/LandStampTool'));
const AgeCalcTool = lazy(() => import('./services/AgeCalcTool'));
const QrWhatsAppTool = lazy(() => import('./services/QrWhatsAppTool'));
const GpaExamTool = lazy(() => import('./services/GpaExamTool'));
const LiveTvRadioHub = lazy(() => import('./services/LiveTvRadioHub'));
const DictionaryTool = lazy(() => import('./DictionaryTool'));

const ToolLoader = () => (
  <div className="rounded-3xl bg-surface border border-border p-10 text-center text-xs font-bold text-muted animate-pulse">
    Loading tool...
  </div>
);

// 2026 PUCSL Domestic CEB Tariff Estimator (with Fixed Charge + 2.5% SSCL)
function calculateCebBill(unitsRaw) {
  const u = Math.max(0, Math.round(Number(unitsRaw) || 0));
  let energy = 0;
  let fixed = 0;

  if (u <= 60) {
    if (u <= 30) {
      energy = u * 6.0;
      fixed = 100;
    } else {
      energy = 30 * 6.0 + (u - 30) * 9.0;
      fixed = 250;
    }
  } else {
    const b1 = Math.min(u, 60);
    const b2 = Math.max(0, Math.min(u, 90) - 60);
    const b3 = Math.max(0, Math.min(u, 120) - 90);
    const b4 = Math.max(0, Math.min(u, 180) - 120);
    const b5 = Math.max(0, u - 180);
    energy = b1 * 15.0 + b2 * 18.0 + b3 * 30.0 + b4 * 42.0 + b5 * 61.0;
    fixed = u <= 90 ? 400 : u <= 120 ? 1000 : u <= 180 ? 1500 : 2000;
  }

  const sub = energy + fixed;
  const sscl = sub * 0.025;
  const total = sub + sscl;
  const isCliff = (u >= 55 && u <= 60) || (u >= 175 && u <= 180);
  return { units: u, energy, fixed, sscl, total, isCliff };
}

function CebCalculatorTool({ lang }) {
  const [units, setUnits] = useState(85);
  const res = calculateCebBill(units);

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <div className="space-y-1">
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-500" />
          <span>{lang === 'si' ? '2026 CEB විදුලි බිල් ගණකය' : lang === 'ta' ? '2026 CEB மின்கட்டணக் கணிப்பான்' : '2026 CEB Electricity Bill Calculator'}</span>
        </h3>
        <p className="text-xs text-muted">
          {lang === 'si'
            ? 'මාසික ඒකක ගණන (kWh) ඇතුළත් කරන්න (ස්ථාවර ගාස්තුව + 2.5% SSCL ඇතුළත්)'
            : lang === 'ta'
            ? 'மாதாந்திர அலகுகளை (kWh) உள்ளிடவும்'
            : 'Enter monthly kWh units (includes fixed charge & 2.5% SSCL)'}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-muted">Units (kWh)</span>
          <input
            type="number"
            min="0"
            max="1000"
            value={units}
            onChange={(e) => setUnits(e.target.value)}
            className="w-24 bg-surface-elevated border border-border rounded-xl px-3 py-1.5 text-right font-mono text-sm font-extrabold text-text"
          />
        </div>
        <input
          type="range"
          min="0"
          max="300"
          value={Math.min(300, Number(units) || 0)}
          onChange={(e) => setUnits(e.target.value)}
          className="w-full accent-primary"
        />
      </div>

      {res.isCliff && (
        <div className="rounded-2xl bg-danger/10 border border-danger/35 p-3.5 flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
          <p className="text-xs font-bold text-danger leading-relaxed">
            {lang === 'si'
              ? 'පරිස්සම් වෙන්න! තව ඒකක කිහිපයකින් ඔබේ බිල එකවර විශාල මුදලකින් වැඩිවීමට ආසන්නයි! (Bill Cliff Alert)'
              : lang === 'ta'
              ? 'கவனம்! இன்னும் சில அலகுகளில் உங்கள் மின்கட்டணம் திடீரென அதிகரிக்கக்கூடும்!'
              : 'Warning! Just a few more units will push you into a higher tariff block (Bill Cliff)!'}
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-2xl bg-surface-elevated border border-border p-3">
          <div className="text-[10px] text-muted">Energy</div>
          <div className="font-mono text-sm font-extrabold text-text">Rs. {res.energy.toFixed(0)}</div>
        </div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3">
          <div className="text-[10px] text-muted">Fixed Charge</div>
          <div className="font-mono text-sm font-extrabold text-text">Rs. {res.fixed.toFixed(0)}</div>
        </div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3">
          <div className="text-[10px] text-muted">SSCL (2.5%)</div>
          <div className="font-mono text-sm font-extrabold text-text">Rs. {res.sscl.toFixed(0)}</div>
        </div>
        <div className="rounded-2xl bg-primary/12 border border-primary/35 p-3">
          <div className="text-[10px] font-bold text-primary">Total Est.</div>
          <div className="font-mono text-base font-black text-primary">Rs. {res.total.toFixed(0)}</div>
        </div>
      </div>
    </div>
  );
}

function DambullaVegTool({ lang }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  const loadPrices = () => {
    setLoading(true);
    setError(false);
    fetch(`/api/dambulla-prices?t=${Date.now()}`, { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const json = await r.json();
        if (!Array.isArray(json?.items) || json.items.length === 0) throw new Error('Empty');
        setData(json);
      })
      .catch(() => {
        setData(null);
        setError(true);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPrices();
  }, []);

  const allItems = data?.items || [];
  const categories = Array.from(
    new Map(allItems.map((it) => [it.categoryEn, lang === 'si' ? it.categorySi : it.categoryEn])).entries()
  );

  const filtered = allItems.filter((it) => {
    if (catFilter !== 'all' && it.categoryEn !== catFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${it.nameSi} ${it.nameEn} ${it.categorySi} ${it.categoryEn}`.toLowerCase().includes(q);
  });

  return (
    <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-3.5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-text flex items-center gap-2">
            <Sprout className="w-5 h-5 text-emerald-500 shrink-0" />
            <span>
              {lang === 'si'
                ? 'දඹුල්ල එළවළු තොග මිල'
                : lang === 'ta'
                ? 'தம்புள்ளை காய்கறி மொத்த விலை'
                : 'Dambulla Wholesale Prices'}
            </span>
          </h3>
          <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {lang === 'si'
                ? 'මූලාශ්‍රය: දඹුල්ල ආර්ථික මධ්‍යස්ථානය (Live)'
                : lang === 'ta'
                ? 'ஆதாரம்: தம்புள்ளை பொருளாதார மையம் (Live)'
                : 'Source: Dambulla Economic Centre (Live)'}
            </span>
            {data?.reportDate && (
              <span className="font-mono font-bold text-muted">
                {lang === 'si' ? `වාර්තා දිනය: ${data.reportDate}` : `Report Date: ${data.reportDate}`}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={loadPrices}
          className="px-3 py-1.5 rounded-xl bg-surface-elevated border border-border text-xs font-bold text-primary hover:border-primary/40"
        >
          {lang === 'si' ? 'යාවත්කාලීන කරන්න' : lang === 'ta' ? 'புதுப்பிக்க' : 'Refresh'}
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton-shimmer h-12 rounded-2xl bg-surface-elevated" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 text-center space-y-3">
          <p className="text-xs sm:text-sm font-bold text-text">
            {lang === 'si'
              ? 'සජීවී දඹුල්ල මිල දත්ත මේ මොහොතේ ලබාගැනීමට නොහැකි විය — නැවත උත්සාහ කරන්න.'
              : lang === 'ta'
              ? 'தம்புள்ளை நேரலை விலையைப் பெற முடியவில்லை — மீண்டும் முயற்சிக்கவும்.'
              : 'Live Dambulla prices are temporarily unavailable — please retry.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={loadPrices}
              className="px-4 py-2 rounded-xl bg-primary text-primary-fg text-xs font-extrabold"
            >
              {lang === 'si' ? 'නැවත උත්සාහ කරන්න' : lang === 'ta' ? 'மீண்டும் முயற்சி' : 'Retry'}
            </button>
            <a
              href="https://topgoviya.lk/dambulla/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-surface border border-border text-xs font-bold text-primary"
            >
              topgoviya.lk/dambulla ↗
            </a>
            <a
              href="https://dambulladec.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-surface border border-border text-xs font-bold text-primary"
            >
              dambulladec.com ↗
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'si'
                  ? 'කැරට්, තක්කාලි, බෝංචි... සොයන්න'
                  : lang === 'ta'
                  ? 'கேரட், தக்காளி... தேடு'
                  : 'Search carrot, tomato, beans...'
              }
              className="w-full bg-surface-elevated border border-border rounded-xl pl-10 pr-3 py-2 text-xs sm:text-sm text-text focus:outline-none focus:border-primary"
            />
          </div>

          {categories.length > 1 && (
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setCatFilter('all')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 border ${
                  catFilter === 'all' ? 'bg-primary text-primary-fg border-primary' : 'bg-surface-elevated text-muted border-border'
                }`}
              >
                {lang === 'si' ? `සියල්ල (${allItems.length})` : `All (${allItems.length})`}
              </button>
              {categories.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCatFilter(key)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 border ${
                    catFilter === key ? 'bg-primary text-primary-fg border-primary' : 'bg-surface-elevated text-muted border-border'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-2xl bg-surface-elevated border border-border/70 px-3.5 py-2.5"
              >
                <div className="min-w-0 flex items-center gap-2">
                  <span className="text-base shrink-0">{item.emoji}</span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-text truncate">
                      {lang === 'en' ? item.nameEn : item.nameSi}
                    </div>
                    <div className="text-[10px] text-muted truncate">
                      {lang === 'en' ? item.nameSi : item.nameEn}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400 whitespace-nowrap shrink-0">
                  Rs. {item.minPrice.toLocaleString()} - {item.maxPrice.toLocaleString()} / kg
                </span>
              </div>
            ))}
          </div>

          <div className="text-[11px] text-muted text-right pt-1">
            {lang === 'si' ? 'තහවුරු කළ මූලාශ්‍රය: ' : 'Verified source: '}
            <a
              href={data.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary font-bold hover:underline"
            >
              topgoviya.lk/dambulla ↗
            </a>
          </div>
        </>
      )}
    </div>
  );
}

function LotteryTool({ lottery, lang }) {
  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-3 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <Ticket className="w-5 h-5 text-primary" />
          <span>{lang === 'si' ? 'NLB & DLB දෛනික ලොතරැයි ප්‍රතිඵල' : 'NLB & DLB Latest Lottery Results'}</span>
        </h3>
        {lottery?.lastUpdated && <span className="text-[11px] font-mono text-muted">{lottery.lastUpdated}</span>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(lottery?.draws || []).map((d) => (
          <div key={d.id} className="rounded-2xl bg-surface-elevated border border-border p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-text">{pickText(d.name, lang)}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/12 text-primary">
                {d.board} #{d.drawNo}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {d.letter && (
                <span className="w-7 h-7 rounded-full bg-accent text-white font-mono text-xs font-black flex items-center justify-center">
                  {d.letter}
                </span>
              )}
              {(d.numbers || []).map((num, idx) => (
                <span key={idx} className="w-7 h-7 rounded-full bg-surface border border-border font-mono text-xs font-extrabold text-text flex items-center justify-center">
                  {num}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TransportTool({ lang }) {
  const [statuses, setStatuses] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sl_train_status_v1') || '{}');
    } catch {
      return {};
    }
  });

  const trains = [
    { id: 'udarata', name: 'Udarata Menike (Colombo → Badulla)', time: '05:55 AM / 08:30 AM' },
    { id: 'ruhunu', name: 'Ruhunu Kumari (Colombo → Matara)', time: '06:30 AM / 03:40 PM' },
    { id: 'yal', name: 'Yal Devi (Colombo → Jaffna)', time: '06:35 AM / 01:45 PM' },
    { id: 'podimenike', name: 'Podi Menike (Colombo → Kandy/Badulla)', time: '08:55 AM' },
  ];

  const buses = [
    { route: 'Makumbura (MMC) ↔ Galle', freq: 'Every 20 mins • 05:30 AM – 09:30 PM' },
    { route: 'Makumbura (MMC) ↔ Matara', freq: 'Every 30 mins • 05:30 AM – 09:00 PM' },
    { route: 'Kadawatha ↔ Galle / Matara', freq: 'Every 45 mins • 06:00 AM – 08:30 PM' },
    { route: 'Pettah / Fort ↔ Katunayake (E03)', freq: 'Every 15 mins • 24h Service' },
  ];

  const toggleStatus = (id) => {
    const next = { ...statuses, [id]: statuses[id] === 'delayed' ? 'ontime' : 'delayed' };
    setStatuses(next);
    try {
      localStorage.setItem('sl_train_status_v1', JSON.stringify(next));
    } catch {}
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-extrabold text-text flex items-center gap-2">
          <TrainFront className="w-4 h-4 text-primary" />
          <span>{lang === 'si' ? 'ප්‍රධාන දුම්රිය & මගී තත්ත්වය' : 'Major Trains (Tap to Report Status)'}</span>
        </h3>
        <div className="space-y-2">
          {trains.map((tr) => {
            const isDelayed = statuses[tr.id] === 'delayed';
            return (
              <div key={tr.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-surface-elevated border border-border/70 px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-text">{tr.name}</div>
                  <div className="text-[10px] font-mono text-muted">{tr.time}</div>
                </div>
                <button
                  onClick={() => toggleStatus(tr.id)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                    isDelayed
                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/35'
                      : 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                  }`}
                >
                  {isDelayed ? 'Delayed' : 'On Time'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-2.5">
        <h4 className="text-sm font-extrabold text-text">
          {lang === 'si' ? 'අධිවේගී මාර්ග බස් කාලසටහන්' : 'Expressway Luxury Bus Routes'}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {buses.map((b, i) => (
            <div key={i} className="rounded-2xl bg-surface-elevated border border-border/70 px-3.5 py-2.5">
              <div className="text-xs font-bold text-text">{b.route}</div>
              <div className="text-[11px] text-muted mt-0.5">{b.freq}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BloodRequestsTool({ lang }) {
  const [requests, setRequests] = useState(() => {
    try {
      const saved = localStorage.getItem('sl_blood_reqs_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      { id: 'b1', group: 'O+', district: 'Colombo', hospital: 'National Hospital Colombo', phone: '0112691111' },
      { id: 'b2', group: 'B-', district: 'Kandy', hospital: 'Teaching Hospital Peradeniya', phone: '0812388001' },
    ];
  });
  const [group, setGroup] = useState('O+');
  const [district, setDistrict] = useState('Colombo');
  const [hospital, setHospital] = useState('');
  const [phone, setPhone] = useState('');

  const addRequest = (e) => {
    e.preventDefault();
    if (!hospital.trim() || !phone.trim()) return;
    const item = { id: `b-${Date.now()}`, group, district, hospital: hospital.trim(), phone: phone.trim() };
    const next = [item, ...requests].slice(0, 15);
    setRequests(next);
    try {
      localStorage.setItem('sl_blood_reqs_v1', JSON.stringify(next));
    } catch {}
    setHospital('');
    setPhone('');
  };

  const shareBloodWa = (r) => {
    const text = encodeURIComponent(
      `🩸 URGENT BLOOD NEEDED (${r.group})\n🏥 ${r.hospital} (${r.district})\n📞 ${r.phone}\n📡 Shared via SL Live Alerts`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={addRequest} className="rounded-3xl bg-surface border border-border p-4 space-y-3">
        <h3 className="text-sm font-extrabold text-text flex items-center gap-2">
          <Droplet className="w-4 h-4 text-danger" />
          <span>{lang === 'si' ? 'හදිසි ලේ අවශ්‍යතාවයක් පළ කරන්න' : 'Post Urgent Blood Request'}</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <select value={group} onChange={(e) => setGroup(e.target.value)} className="bg-surface-elevated border border-border rounded-xl px-2.5 py-2 text-xs font-bold text-text">
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <select value={district} onChange={(e) => setDistrict(e.target.value)} className="bg-surface-elevated border border-border rounded-xl px-2.5 py-2 text-xs font-bold text-text">
            {SRI_LANKA_DISTRICTS.map((d) => (
              <option key={d.id} value={d.name.en}>{pickText(d.name, lang)}</option>
            ))}
          </select>
          <input type="text" value={hospital} onChange={(e) => setHospital(e.target.value)} placeholder="Hospital" className="bg-surface-elevated border border-border rounded-xl px-2.5 py-2 text-xs text-text" />
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="bg-surface-elevated border border-border rounded-xl px-2.5 py-2 text-xs text-text" />
        </div>
        <button type="submit" className="px-4 py-2 rounded-xl bg-danger text-white text-xs font-extrabold hover:opacity-90">
          {lang === 'si' ? 'පළ කරන්න' : 'Post Request'}
        </button>
      </form>

      <div className="space-y-2.5">
        {requests.map((r) => (
          <div key={r.id} className="rounded-2xl bg-surface border border-border p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-2xl bg-danger/15 text-danger font-black text-sm flex items-center justify-center shrink-0">
                {r.group}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-text truncate">{r.hospital}</div>
                <div className="text-[11px] text-muted">{r.district} • {r.phone}</div>
              </div>
            </div>
            <button onClick={() => shareBloodWa(r)} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#25D366] text-black text-xs font-extrabold shrink-0">
              <Share2 className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// 100% Trilingual Gov Docs Checklist (Sinhala, English, Tamil)
function GovDocsChecklistTool({ lang }) {
  const DOCS = [
    {
      id: 'passport',
      title: {
        si: 'විදේශ ගමන් බලපත්‍රය (Passport)',
        en: 'Passport (All-Island / One-Day)',
        ta: 'கடவுச்சீட்டு (Passport)',
      },
      items: [
        { si: 'සම්පූර්ණ කළ K35A අයදුම්පත', en: 'Completed Form K35A', ta: 'பூர்த்தி செய்யப்பட்ட K35A படிவம்' },
        { si: 'උප්පැන්න සහතිකයේ මුල් පිටපත සහ ඡායා පිටපතක්', en: 'Original Birth Certificate + Copy', ta: 'பிறப்புச் சான்றிதழ் அசல் மற்றும் நகல்' },
        { si: 'ජාතික හැඳුනුම්පතේ මුල් පිටපත සහ ඡායා පිටපතක්', en: 'Original NIC + Copy', ta: 'தேசிய அடையாள அட்டை அசல் மற்றும் நகல்' },
        { si: 'අනුමත ස්ටූඩියෝ ප්‍රමාණයේ වර්ණ ඡායාරූප කුවිතාන්සිය', en: 'Authorized Studio Photo Receipt', ta: 'அங்கீகரிக்கப்பட்ட ஸ்டுடியோ புகைப்பட ரசீது' },
        { si: 'දැනට ඇති Passport එක (අලුත් කිරීමට නම්)', en: 'Current Passport (if renewal)', ta: 'தற்போதைய கடவுச்சீட்டு (புதுப்பிப்பதற்கு)' },
      ],
    },
    {
      id: 'license',
      title: {
        si: 'රියැදුරු බලපත්‍රය (Driving License)',
        en: 'Driving License (DMT)',
        ta: 'சாரதி அனுமதிப்பத்திரம்',
      },
      items: [
        { si: 'ජාතික හැඳුනුම්පතේ මුල් පිටපත (NIC)', en: 'Original National Identity Card (NIC)', ta: 'தேசிய அடையாள அட்டை (அசல்)' },
        { si: 'NTMI වෛද්‍ය යෝග්‍යතා සහතිකය', en: 'NTMI Medical Fitness Certificate', ta: 'NTMI மருத்துவ தகுதிச் சான்றிதழ்' },
        { si: 'උප්පැන්න සහතිකයේ මුල් පිටපත', en: 'Original Birth Certificate', ta: 'பிறப்புச் சான்றிதழ் (அசல்)' },
        { si: 'පැරණි රියැදුරු බලපත්‍රය (අලුත් කිරීමට නම්)', en: 'Existing License (for renewal)', ta: 'பழைய சாரதி அனுமதிப்பத்திரம்' },
      ],
    },
    {
      id: 'nic',
      title: {
        si: 'ජාතික හැඳුනුම්පත (NIC)',
        en: 'National Identity Card (DRP)',
        ta: 'தேசிய அடையாள அட்டை (NIC)',
      },
      items: [
        { si: 'ග්‍රාම නිලධාරී සහතික කළ අයදුම්පත (V1/V7/V8)', en: 'Application Form certified by GN (V1/V7/V8)', ta: 'கிராம சேவகர் சான்றளித்த விண்ணப்பம்' },
        { si: 'උප්පැන්න සහතිකයේ මුල් පිටපත', en: 'Original Birth Certificate', ta: 'பிறப்புச் சான்றிதழ் (அசல்)' },
        { si: 'ස්ටූඩියෝ වර්ණ ඡායාරූප කුවිතාන්සිය', en: 'Studio Photo Receipt', ta: 'ஸ்டுடியோ புகைப்பட ரசீது' },
        { si: 'පොලිස් වාර්තාව (හැඳුනුම්පත නැති වුවහොත් පමණක්)', en: 'Police Report (only if lost)', ta: 'பொலிஸ் அறிக்கை (காணாமல் போனால் மட்டும்)' },
      ],
    },
    {
      id: 'revenue',
      title: {
        si: 'වාහන ආදායම් බලපත්‍රය (e-Revenue License)',
        en: 'e-Revenue License (Vehicle)',
        ta: 'வாகன வருமான உரிமம் (e-Revenue)',
      },
      items: [
        { si: 'පසුගිය වසරේ ආදායම් බලපත්‍රය', en: 'Previous Year Revenue License', ta: 'கடந்த ஆண்டின் வருமான உரிமம்' },
        { si: 'වලංගු රක්ෂණ සහතිකය (Insurance Card)', en: 'Valid Insurance Certificate', ta: 'செல்லுபடியாகும் காப்புறுதிச் சான்றிதழ்' },
        { si: 'වලංගු දුම් පරීක්ෂණ වාර්තාව (Emission Test)', en: 'Valid Vehicle Emission Test (VET)', ta: 'புகைப் பரிசோதனை அறிக்கை (VET)' },
        { si: 'ඔන්ලයින් ගෙවීමට බැංකු කාඩ්පතක් (Debit/Credit)', en: 'Debit/Credit Card for online payment', ta: 'ஆன்லைன் கட்டணத்திற்கு வங்கி அட்டை' },
      ],
    },
  ];

  const [checked, setChecked] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sl_gov_docs_v1') || '{}');
    } catch {
      return {};
    }
  });

  const toggle = (key) => {
    const next = { ...checked, [key]: !checked[key] };
    setChecked(next);
    try {
      localStorage.setItem('sl_gov_docs_v1', JSON.stringify(next));
    } catch {}
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      {DOCS.map((doc) => (
        <div key={doc.id} className="rounded-3xl bg-surface border border-border p-4 space-y-2.5">
          <h4 className="text-sm font-extrabold text-text flex items-center gap-1.5">
            <ClipboardCheck className="w-4 h-4 text-primary shrink-0" />
            <span>{pickText(doc.title, lang)}</span>
          </h4>
          <div className="space-y-1.5">
            {doc.items.map((item, idx) => {
              const key = `${doc.id}-${idx}`;
              const done = Boolean(checked[key]);
              return (
                <button
                  key={key}
                  onClick={() => toggle(key)}
                  className="w-full text-left flex items-center gap-2 rounded-xl bg-surface-elevated px-2.5 py-2 text-xs hover:bg-primary/5 transition-colors"
                >
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${done ? 'text-emerald-500' : 'text-muted/40'}`} />
                  <span className={done ? 'line-through text-muted' : 'text-text font-medium'}>
                    {pickText(item, lang)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ServicesHubSection({ lottery, sports }) {
  const { t, lang, openAiWithPrompt, setActiveTab } = useApp();
  const [activeTool, setActiveTool] = useState(null);
  const [aiQuery, setAiQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [toolSearch, setToolSearch] = useState('');
  const [searchOpenOverlay, setSearchOpenOverlay] = useState(false);
  const sentinelRef = useRef(null);
  const catRowRef = useRef(null);
  const overlayInputRef = useRef(null);

  useEffect(() => {
    if (activeTool) return;
    const sentinel = sentinelRef.current;
    const catRow = catRowRef.current;
    if (!sentinel || !catRow || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        catRow.dataset.searchHidden = entry.isIntersecting ? 'false' : 'true';
      },
      { threshold: 0, rootMargin: '-140px 0px 0px 0px' }
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, [activeTool]);

  const openSearchOverlay = () => {
    setSearchOpenOverlay(true);
    setTimeout(() => overlayInputRef.current?.focus(), 60);
  };

  const aiPrompts =
    lang === 'en'
      ? ['Today weather?', 'Spilling reservoirs?', 'USD & gold rate?', 'Petrol & gas price?']
      : lang === 'ta'
      ? ['இன்றைய வானிலை?', 'வழிந்தோடும் நீர்த்தேக்கங்கள்?', 'டாலர் & தங்க விலை?', 'பெட்ரோல் & எரிவாயு விலை?']
      : ['අද කාලගුණය?', 'වාන් දමන වැව්?', 'අද ඩොලර් & රන් මිල?', 'පෙට්‍රල් & ගෑස් මිල?'];

  const handleAiSubmit = (e) => {
    e.preventDefault();
    const q = aiQuery.trim();
    if (!q) return;
    openAiWithPrompt(q);
    setAiQuery('');
  };

  const categories = SERVICE_CATEGORIES.map((c) => ({
    id: c.id,
    label: pickText(c.label, lang),
  }));

  const rawDefs = [
    { id: 'livetvradio', cat: 'ai', liveBadge: true, icon: Tv, tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/12' },
    { id: 'dictionary', cat: 'smart', icon: BookOpen, tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/12' },
    { id: 'govforms', cat: 'gov', icon: Landmark, tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/12' },
    { id: 'ceb', cat: 'money', icon: Zap, tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/12' },
    { id: 'waterbill', cat: 'money', icon: Droplets, tone: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/12' },
    { id: 'salary', cat: 'money', icon: Receipt, tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12' },
    { id: 'leasing', cat: 'money', icon: Car, tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/12' },
    { id: 'fueltrip', cat: 'money', icon: Fuel, tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/12' },
    { id: 'goldpawum', cat: 'money', icon: Gem, tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/12' },
    { id: 'rates', cat: 'money', icon: Coins, tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/12' },
    { id: 'cv', cat: 'docs', icon: FileText, tone: 'text-teal-600 dark:text-teal-400 bg-teal-500/12' },
    { id: 'singlish', cat: 'docs', icon: Languages, tone: 'text-primary bg-primary/12' },
    { id: 'letter', cat: 'docs', icon: FileSignature, tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/12' },
    { id: 'invoice', cat: 'docs', icon: ReceiptText, tone: 'text-teal-600 dark:text-teal-400 bg-teal-500/12' },
    { id: 'idphoto', cat: 'docs', icon: Camera, tone: 'text-violet-600 dark:text-violet-400 bg-violet-500/12' },
    { id: 'imgopt', cat: 'docs', icon: ImageDown, tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12' },
    { id: 'nic', cat: 'smart', icon: IdCard, tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/12' },
    { id: 'postal', cat: 'smart', icon: Mail, tone: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/12' },
    { id: 'land', cat: 'smart', icon: Ruler, tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12' },
    { id: 'age', cat: 'smart', icon: Cake, tone: 'text-pink-600 dark:text-pink-400 bg-pink-500/12' },
    { id: 'qr', cat: 'smart', icon: QrCode, tone: 'text-primary bg-primary/12' },
    { id: 'gpa', cat: 'smart', icon: GraduationCap, tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/12' },
    { id: 'holidays', cat: 'smart', icon: CalendarDays, tone: 'text-teal-600 dark:text-teal-400 bg-teal-500/12' },
    { id: 'transport', cat: 'smart', icon: TrainFront, tone: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/12' },
    { id: 'calc', cat: 'ai', icon: Calculator, tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/12' },
    { id: 'recipes', cat: 'ai', icon: UtensilsCrossed, tone: 'text-orange-600 dark:text-orange-400 bg-orange-500/12' },
    { id: 'stations', cat: 'ai', icon: Fuel, tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/12' },
    { id: 'health', cat: 'ai', icon: Hospital, tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12' },
    { id: 'sports', cat: 'ai', icon: Trophy, tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/12' },
    { id: 'veg', cat: 'ai', icon: Sprout, tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12' },
    { id: 'lottery', cat: 'ai', icon: Ticket, tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/12' },
    { id: 'blood', cat: 'ai', icon: Droplet, tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/12' },
    { id: 'docs', cat: 'gov', icon: ClipboardCheck, tone: 'text-slate-600 dark:text-slate-300 bg-slate-500/12' },
  ];

  const tiles = rawDefs.map((d) => {
    const m = SERVICES_META[d.id];
    return {
      ...d,
      title: pickText(m.title, lang),
      sub: pickText(m.sub, lang),
      searchBlob: `${m.title.si} ${m.title.en} ${m.title.ta} ${m.sub.si} ${m.sub.en} ${m.sub.ta} ${m.keywords || ''} ${d.id}`.toLowerCase(),
    };
  });

  // Smart cross-language search (matches Sinhala, English, Tamil, and abbreviations like CV, NIC, CEB, QR, PDF)
  const visibleTiles = tiles.filter((tile) => {
    if (catFilter !== 'all' && tile.cat !== catFilter) return false;
    const q = toolSearch.trim().toLowerCase();
    if (!q) return true;
    return tile.searchBlob.includes(q);
  });

  if (activeTool) {
    const activeTile = tiles.find((x) => x.id === activeTool);
    const ActiveIcon = activeTile?.icon;
    return (
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => setActiveTool(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-surface border border-border text-xs sm:text-sm font-extrabold text-primary hover:border-primary/50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.services.back}</span>
          </button>

          {activeTile && (
            <div className="flex items-center gap-2 min-w-0">
              {ActiveIcon && (
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${activeTile.tone}`}>
                  <ActiveIcon className="w-4 h-4" />
                </div>
              )}
              <div className="min-w-0 text-right">
                <div className="text-xs sm:text-sm font-extrabold text-text truncate">{activeTile.title}</div>
                <div className="text-[10px] sm:text-xs text-muted truncate">{activeTile.sub}</div>
              </div>
            </div>
          )}
        </div>

        <Suspense fallback={<ToolLoader />}>
          {activeTool === 'livetvradio' && <LiveTvRadioHub />}
          {activeTool === 'dictionary' && <DictionaryTool />}
          {activeTool === 'govforms' && <GovFormsHubTool />}
          {activeTool === 'rates' && <RatesSection />}
          {activeTool === 'ceb' && <CebBill2026Tool />}
          {activeTool === 'waterbill' && <WaterBillTool lang={lang} />}
          {activeTool === 'salary' && <SalaryTaxTool />}
          {activeTool === 'leasing' && <LeasingCalcTool />}
          {activeTool === 'fueltrip' && <FuelTripTool />}
          {activeTool === 'goldpawum' && <GoldPawumTool />}
          {activeTool === 'calc' && <CalculatorTool lang={lang} />}
          {activeTool === 'cv' && <CvBuilderTool />}
          {activeTool === 'singlish' && <SinglishTool />}
          {activeTool === 'letter' && <OfficialLetterTool />}
          {activeTool === 'invoice' && <InvoiceMakerTool />}
          {activeTool === 'idphoto' && <IdPhotoMakerTool />}
          {activeTool === 'imgopt' && <ImageOptimizerTool />}
          {activeTool === 'nic' && <NicDecoderTool />}
          {activeTool === 'postal' && <PostalCodeTool />}
          {activeTool === 'land' && <LandStampTool />}
          {activeTool === 'age' && <AgeCalcTool />}
          {activeTool === 'qr' && <QrWhatsAppTool />}
          {activeTool === 'gpa' && <GpaExamTool />}
          {activeTool === 'recipes' && <RecipesHubTool />}
          {activeTool === 'stations' && <NearbyStationsMapTool />}
          {activeTool === 'health' && <HealthFacilitiesTool />}
          {activeTool === 'sports' && <MultiSportsHub sports={sports} />}
          {activeTool === 'veg' && <DambullaVegTool lang={lang} />}
          {activeTool === 'holidays' && <HolidayCalendarTool lang={lang} />}
          {activeTool === 'lottery' && <LotteryTool lottery={lottery} lang={lang} />}
          {activeTool === 'transport' && <TransportTool lang={lang} />}
          {activeTool === 'blood' && <BloodRequestsTool lang={lang} />}
          {activeTool === 'docs' && <GovDocsChecklistTool lang={lang} />}
        </Suspense>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      {/* Clean Header & Natural-Scroll Search Bar (duplicate SOS/AI cards removed — available via floating buttons) */}
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-extrabold text-text">{t.services.title}</h2>
          <span className="text-xs font-bold text-muted shrink-0">
            {lang === 'si'
              ? `සේවා ${visibleTiles.length}ක්`
              : lang === 'ta'
              ? `${visibleTiles.length} சேவைகள்`
              : `${visibleTiles.length} tools`}
          </span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={toolSearch}
            onChange={(e) => setToolSearch(e.target.value)}
            placeholder={
              lang === 'si'
                ? 'සේවා සොයන්න... උදා: CV, NIC, බිල්'
                : lang === 'ta'
                ? 'தேடு... எ.கா: CV, NIC, பில்'
                : 'Search tools... e.g. CV, NIC, bill'
            }
            className="w-full min-h-[42px] bg-surface border border-border rounded-2xl pl-11 pr-10 py-2 text-sm text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          {toolSearch.trim() && (
            <button
              type="button"
              onClick={() => setToolSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-surface-elevated text-muted hover:text-text flex items-center justify-center active:scale-95"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 1px invisible sentinel watched by IntersectionObserver */}
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full pointer-events-none -my-3" />

      {/* 100% Solid Opaque Sticky Category Pills + GPU Side Search Icon */}
      <div
        className="sticky-gpu-bar sticky z-30 -mx-3.5 sm:-mx-6 px-3.5 sm:px-6 py-2 bg-white dark:bg-[#060b14] border-b border-border"
        style={{ top: 'var(--sl-header-h, 148px)' }}
      >
        <div
          ref={catRowRef}
          data-search-hidden="false"
          className="news-cat-row relative flex flex-nowrap items-center justify-between gap-1.5 min-w-0"
        >
          <div className="news-cat-pills flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setCatFilter(c.id)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 border active:scale-95 ${
                  catFilter === c.id
                    ? 'bg-primary text-primary-fg border-primary'
                    : 'bg-surface-elevated text-muted border-border hover:text-text'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openSearchOverlay}
            aria-label="Search tools"
            className="news-compact-search-btn ml-auto shrink-0 w-8 h-8 rounded-full bg-surface-elevated border border-border text-primary flex items-center justify-center active:scale-95"
          >
            <Search className="w-4 h-4" />
          </button>

          {searchOpenOverlay && (
            <div className="absolute inset-0 z-10 flex items-center gap-1.5 bg-white dark:bg-[#060b14]">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  ref={overlayInputRef}
                  type="text"
                  value={toolSearch}
                  onChange={(e) => setToolSearch(e.target.value)}
                  placeholder={
                    lang === 'si'
                      ? 'සේවා සොයන්න...'
                      : lang === 'ta'
                      ? 'தேடு...'
                      : 'Search tools...'
                  }
                  className="w-full h-9 bg-surface-elevated border border-border rounded-full pl-9 pr-3 text-sm text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <button
                type="button"
                onClick={() => setSearchOpenOverlay(false)}
                aria-label="Close search"
                className="shrink-0 w-9 h-9 rounded-full bg-surface-elevated border border-border text-muted hover:text-text flex items-center justify-center active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Clean Categorized Mobile App-Drawer Icon Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {visibleTiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              onClick={() => setActiveTool(tile.id)}
              className="text-left rounded-3xl bg-surface border border-border p-4 shadow-sm hover:border-primary/45 hover:bg-surface-elevated/40 transition-all flex flex-col gap-3 active:scale-[0.98]"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${tile.tone}`}>
                  <Icon className="w-5 h-5" />
                </div>
                {tile.liveBadge && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-extrabold">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    LIVE
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-text leading-snug">
                  {tile.title}
                </div>
                <p className="text-[11px] text-muted mt-0.5 leading-snug line-clamp-2">
                  {tile.sub}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
