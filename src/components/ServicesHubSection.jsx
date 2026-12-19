import React, { useEffect, useState } from 'react';
import {
  Coins,
  Zap,
  Sprout,
  CalendarDays,
  Ticket,
  TrainFront,
  Droplet,
  ClipboardCheck,
  ArrowLeft,
  AlertTriangle,
  Sunrise,
  Sunset,
  Clock,
  Share2,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { SRI_LANKA_DISTRICTS } from '../data/sriLankaDistricts';
import RatesSection from './RatesSection';

// Complete 2027 Sri Lanka Official Holidays (All 12 Poya Days + Public/Bank/Mercantile)
const SL_HOLIDAYS_2027 = [
  { date: '2027-01-15', type: 'Public/Bank/Merc', name: { si: 'තෛපොංගල් දිනය', en: 'Tamil Thai Pongal Day', ta: 'தைப்பொங்கல் தினம்' } },
  { date: '2027-01-22', type: 'Poya', name: { si: 'දුරුතු පුර පසළොස්වක පෝය', en: 'Duruthu Full Moon Poya', ta: 'துருது பௌர்ணமி' } },
  { date: '2027-02-04', type: 'Public/Bank/Merc', name: { si: 'ජාතික නිදහස් දිනය', en: 'National Independence Day', ta: 'தேசிய சுதந்திர தினம்' } },
  { date: '2027-02-20', type: 'Poya', name: { si: 'නවම් පුර පසළොස්වක පෝය', en: 'Navam Full Moon Poya', ta: 'நவம் பௌர்ணமி' } },
  { date: '2027-03-06', type: 'Public/Bank', name: { si: 'මහා ශිව රාත්‍රී දිනය', en: 'Maha Sivarathri Day', ta: 'மகா சிவராத்திரி' } },
  { date: '2027-03-10', type: 'Public/Bank', name: { si: 'ඊදුල් ෆිතර් (රාමසාන්)', en: 'Id-Ul-Fitr (Ramazan)', ta: 'ஈதுல் பித்ர்' } },
  { date: '2027-03-22', type: 'Poya', name: { si: 'මැදින් පුර පසළොස්වක පෝය', en: 'Medin Full Moon Poya', ta: 'மெதின் பௌர்ணமி' } },
  { date: '2027-03-26', type: 'Public/Bank', name: { si: 'මහ සිකුරාදා', en: 'Good Friday', ta: 'புனித வெள்ளி' } },
  { date: '2027-04-13', type: 'Public/Bank/Merc', name: { si: 'අලුත් අවුරුදු පෙර දිනය', en: 'Sinhala & Tamil New Year Eve', ta: 'புத்தாண்டு முன் தினம்' } },
  { date: '2027-04-14', type: 'Public/Bank/Merc', name: { si: 'සිංහල හා දෙමළ අලුත් අවුරුද්ද', en: 'Sinhala & Tamil New Year Day', ta: 'தமிழ் சிங்கள புத்தாண்டு' } },
  { date: '2027-04-20', type: 'Poya', name: { si: 'බක් පුර පසළොස්වක පෝය', en: 'Bak Full Moon Poya', ta: 'பக் பௌர்ணமி' } },
  { date: '2027-05-01', type: 'Public/Bank/Merc', name: { si: 'ලෝක කම්කරු දිනය', en: 'May Day', ta: 'மே தினம்' } },
  { date: '2027-05-17', type: 'Public/Bank', name: { si: 'ඊදුල් අල්හා (හජ්ජි)', en: 'Id-Ul-Alha (Hadji)', ta: 'ஹஜ்ஜுப் பெருநாள்' } },
  { date: '2027-05-20', type: 'Poya', name: { si: 'වෙසක් පුර පසළොස්වක පෝය', en: 'Vesak Full Moon Poya', ta: 'வெசாக் பௌர்ணமி' } },
  { date: '2027-05-21', type: 'Public/Bank/Merc', name: { si: 'වෙසක් පසු දිනය', en: 'Day Following Vesak Poya', ta: 'வெசாக் மறுநாள்' } },
  { date: '2027-06-18', type: 'Poya', name: { si: 'පොසොන් පුර පසළොස්වක පෝය', en: 'Poson Full Moon Poya', ta: 'பொசன் பௌர்ணமி' } },
  { date: '2027-07-18', type: 'Poya', name: { si: 'ඇසළ පුර පසළොස්වක පෝය', en: 'Esala Full Moon Poya', ta: 'எசல பௌர்ணமி' } },
  { date: '2027-08-16', type: 'Poya', name: { si: 'නිකිණි පුර පසළොස්වක පෝය', en: 'Nikini Full Moon Poya', ta: 'நிக்கினி பௌர்ணமி' } },
  { date: '2027-08-16', type: 'Public/Bank/Merc', name: { si: 'මිලාද්-උන්-නබි', en: 'Milad-Un-Nabi', ta: 'மீலாதுன் நபி' } },
  { date: '2027-09-15', type: 'Poya', name: { si: 'බිනර පුර පසළොස්වක පෝය', en: 'Binara Full Moon Poya', ta: 'பினர பௌர்ணமி' } },
  { date: '2027-10-14', type: 'Poya', name: { si: 'වප් පුර පසළොස්වක පෝය', en: 'Vap Full Moon Poya', ta: 'வப் பௌர்ணமி' } },
  { date: '2027-10-29', type: 'Public/Bank', name: { si: 'දීපවාලි උත්සව දිනය', en: 'Deepavali Festival Day', ta: 'தீபாவளி பண்டிகை' } },
  { date: '2027-11-13', type: 'Poya', name: { si: 'ඉල් පුර පසළොස්වක පෝය', en: 'Il Full Moon Poya', ta: 'இல் பௌர்ணமி' } },
  { date: '2027-12-13', type: 'Poya', name: { si: 'උඳුවප් පුර පසළොස්වක පෝය', en: 'Unduvap Full Moon Poya', ta: 'உந்துவப் பௌர்ணமி' } },
  { date: '2027-12-25', type: 'Public/Bank/Merc', name: { si: 'නත්තල් දිනය', en: 'Christmas Day', ta: 'நத்தார் தினம்' } },
];

const RAHU_WEEK = [
  { day: { si: 'ඉරිදා', en: 'Sunday', ta: 'ஞாயிறு' }, time: '04:30 PM – 06:00 PM' },
  { day: { si: 'සඳුදා', en: 'Monday', ta: 'திங்கள்' }, time: '07:30 AM – 09:00 AM' },
  { day: { si: 'අඟහරුවාදා', en: 'Tuesday', ta: 'செவ்வாய்' }, time: '03:00 PM – 04:30 PM' },
  { day: { si: 'බදාදා', en: 'Wednesday', ta: 'புதன்' }, time: '12:00 PM – 01:30 PM' },
  { day: { si: 'බ්‍රහස්පතින්දා', en: 'Thursday', ta: 'வியாழன்' }, time: '01:30 PM – 03:00 PM' },
  { day: { si: 'සිකුරාදා', en: 'Friday', ta: 'வெள்ளி' }, time: '10:30 AM – 12:00 PM' },
  { day: { si: 'සෙනසුරාදා', en: 'Saturday', ta: 'சனி' }, time: '09:00 AM – 10:30 AM' },
];

// 2026 PUCSL Domestic CEB Tariff Estimator (with Fixed Charge + 2.5% SSCL)
function calculateCebBill(unitsRaw) {
  const u = Math.max(0, Math.round(Number(unitsRaw) || 0));
  let energy = 0;
  let fixed = 0;

  if (u <= 60) {
    // Low-usage domestic block
    if (u <= 30) {
      energy = u * 6.0;
      fixed = 100;
    } else {
      energy = 30 * 6.0 + (u - 30) * 9.0;
      fixed = 250;
    }
  } else {
    // Standard domestic block (>60 kWh)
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
  const [veg, setVeg] = useState([]);
  const [updated, setUpdated] = useState('');

  useEffect(() => {
    fetch(`/data/rates.json?t=${Math.floor(Date.now() / 60000)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.dambullaVeg) setVeg(d.dambullaVeg);
        if (d?.lastUpdated) setUpdated(d.lastUpdated);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-3 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <Sprout className="w-5 h-5 text-emerald-500" />
          <span>{lang === 'si' ? 'දඹුල්ල එළවළු තොග මිල' : 'Dambulla Vegetable Wholesale Rates'}</span>
        </h3>
        {updated && <span className="text-[11px] font-mono text-muted">{updated}</span>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {veg.map((item) => (
          <div key={item.id} className="flex items-center justify-between rounded-2xl bg-surface-elevated border border-border/70 px-3.5 py-2.5">
            <span className="text-xs font-bold text-text">{pickText(item.name, lang)}</span>
            <span className="font-mono text-xs font-black text-emerald-600 dark:text-emerald-400">{item.price}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Holidays2027Tool({ lang }) {
  const todayRahu = RAHU_WEEK[new Date().getDay()];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-3xl bg-surface border border-border p-4 space-y-1">
          <div className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span>{lang === 'si' ? 'අද රාහු කාලය' : "Today's Rahu Kalaya"} • {pickText(todayRahu.day, lang)}</span>
          </div>
          <div className="font-mono text-lg font-black text-text">{todayRahu.time}</div>
        </div>
        <div className="rounded-3xl bg-surface border border-border p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-muted flex items-center gap-1"><Sunrise className="w-3.5 h-3.5 text-amber-500" /> Sunrise</div>
            <div className="font-mono text-base font-black text-text">06:18 AM</div>
          </div>
          <div>
            <div className="text-[11px] text-muted flex items-center gap-1"><Sunset className="w-3.5 h-3.5 text-orange-500" /> Sunset</div>
            <div className="font-mono text-base font-black text-text">06:01 PM</div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-extrabold text-text flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-primary" />
          <span>2027 Sri Lanka Official Holidays & All 12 Poya Days</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-1">
          {SL_HOLIDAYS_2027.map((h, i) => (
            <div key={i} className="flex items-center justify-between gap-2 rounded-2xl bg-surface-elevated border border-border/70 px-3 py-2">
              <div className="min-w-0">
                <div className="text-xs font-bold text-text truncate">{pickText(h.name, lang)}</div>
                <div className="text-[10px] text-muted font-mono">{h.date} • {h.type}</div>
              </div>
              {h.type === 'Poya' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-primary/12 text-primary shrink-0">
                  POYA
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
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
                <span
                  key={idx}
                  className="w-7 h-7 rounded-full bg-surface border border-border font-mono text-xs font-extrabold text-text flex items-center justify-center"
                >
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
                  {isDelayed ? 'Delayed (Passenger)' : 'On Time'}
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
            <button
              onClick={() => shareBloodWa(r)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#25D366] text-black text-xs font-extrabold shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function GovDocsChecklistTool() {
  const DOCS = [
    { id: 'passport', title: 'Passport (All-Island / One-Day)', items: ['Completed Form K35A', 'Original Birth Certificate + Copy', 'Original NIC + Copy', 'Studio Photo Slip (Authorized)', 'Current Passport (if renewal)'] },
    { id: 'license', title: 'Driving License (DMT)', items: ['National Identity Card (NIC)', 'NTMI Medical Fitness Certificate', 'Original Birth Certificate', 'Existing License (for renewal)'] },
    { id: 'nic', title: 'National Identity Card (DRP)', items: ['Application Form (V1/V7/V8 via GN)', 'Original Birth Certificate', 'Studio Photo Receipt', 'Police Report (only if lost)'] },
    { id: 'revenue', title: 'e-Revenue License (Vehicle)', items: ['Previous Year Revenue License', 'Valid Insurance Certificate', 'Valid Vehicle Emission Test (VET)', 'Credit/Debit Card for online pay'] },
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
            <ClipboardCheck className="w-4 h-4 text-primary" />
            <span>{doc.title}</span>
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
                  <span className={done ? 'line-through text-muted' : 'text-text font-medium'}>{item}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ServicesHubSection({ lottery }) {
  const { t, lang } = useApp();
  const [activeTool, setActiveTool] = useState(null); // null = App Drawer Grid

  const tiles = [
    { id: 'rates', title: t.services.ratesTitle, sub: t.services.ratesSub, icon: Coins, tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/12' },
    { id: 'ceb', title: t.services.cebTitle, sub: t.services.cebSub, icon: Zap, tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/12' },
    { id: 'veg', title: t.services.vegTitle, sub: t.services.vegSub, icon: Sprout, tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12' },
    { id: 'holidays', title: t.services.holidaysTitle, sub: t.services.holidaysSub, icon: CalendarDays, tone: 'text-teal-600 dark:text-teal-400 bg-teal-500/12' },
    { id: 'lottery', title: t.services.lotteryTitle, sub: t.services.lotterySub, icon: Ticket, tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/12' },
    { id: 'transport', title: t.services.transportTitle, sub: t.services.transportSub, icon: TrainFront, tone: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/12' },
    { id: 'blood', title: t.services.bloodTitle, sub: t.services.bloodSub, icon: Droplet, tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/12' },
    { id: 'docs', title: t.services.docsTitle, sub: t.services.docsSub, icon: ClipboardCheck, tone: 'text-slate-600 dark:text-slate-300 bg-slate-500/12' },
  ];

  if (activeTool) {
    return (
      <section className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-surface border border-border text-xs font-extrabold text-primary hover:border-primary/50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.services.back}</span>
        </button>

        {activeTool === 'rates' && <RatesSection />}
        {activeTool === 'ceb' && <CebCalculatorTool lang={lang} />}
        {activeTool === 'veg' && <DambullaVegTool lang={lang} />}
        {activeTool === 'holidays' && <Holidays2027Tool lang={lang} />}
        {activeTool === 'lottery' && <LotteryTool lottery={lottery} lang={lang} />}
        {activeTool === 'transport' && <TransportTool lang={lang} />}
        {activeTool === 'blood' && <BloodRequestsTool lang={lang} />}
        {activeTool === 'docs' && <GovDocsChecklistTool />}
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 shadow-sm">
        <h2 className="text-base sm:text-lg font-extrabold text-text">{t.services.title}</h2>
        <p className="text-xs text-muted mt-0.5">{t.services.subtitle}</p>
      </div>

      {/* Clean 2-Column Mobile App-Drawer Icon Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              onClick={() => setActiveTool(tile.id)}
              className="text-left rounded-3xl bg-surface border border-border p-4 shadow-sm hover:border-primary/45 hover:bg-surface-elevated/40 transition-all flex flex-col gap-3 active:scale-[0.98]"
            >
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${tile.tone}`}>
                <Icon className="w-5 h-5" />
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
