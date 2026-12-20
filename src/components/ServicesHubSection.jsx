import React, { Suspense, lazy, useEffect, useState } from 'react';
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
  PhoneCall,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { SRI_LANKA_DISTRICTS } from '../data/sriLankaDistricts';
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

  const categories = [
    { id: 'all', label: lang === 'si' ? 'සියල්ල (All)' : 'All' },
    { id: 'gov', label: lang === 'si' ? '🏛️ රාජ්‍ය අයදුම්පත්' : '🏛️ Gov Forms' },
    { id: 'money', label: lang === 'si' ? '💰 මුදල් & බිල්පත්' : '💰 Money & Bills' },
    { id: 'docs', label: lang === 'si' ? '📄 ලියකියවිලි & Print' : '📄 Docs & Print' },
    { id: 'smart', label: lang === 'si' ? '🇱🇰 Smart සේවා' : '🇱🇰 SL Smart' },
    { id: 'ai', label: lang === 'si' ? '⚡ AI & හදිසි' : '⚡ AI & Life' },
  ];

  const tiles = [
    { id: 'govforms', cat: 'gov', title: lang === 'si' ? 'රාජ්‍ය ආයතන අයදුම්පත්' : 'SL Gov Forms Hub', sub: 'Passport, NIC, DMT, RGD, IRD, EPF', icon: Landmark, tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/12' },
    { id: 'ceb', cat: 'money', title: lang === 'si' ? 'CEB විදුලි බිල් (2026)' : 'CEB/LECO Bill (2026)', sub: 'May 2026 PUCSL + 2.5% SSCL', icon: Zap, tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/12' },
    { id: 'waterbill', cat: 'money', title: lang === 'si' ? 'ජල බිල්පත් ගණකය' : 'NWSDB Water Bill', sub: 'Gazette 2398/19 Cascading', icon: Droplets, tone: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/12' },
    { id: 'salary', cat: 'money', title: lang === 'si' ? 'වැටුප් බදු (APIT) & EPF' : 'Salary Tax & EPF/ETF', sub: 'IRD 2025/26 Table No. 01', icon: Receipt, tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12' },
    { id: 'leasing', cat: 'money', title: lang === 'si' ? 'ලීසිං & ණය වාරික' : 'Leasing & Loan EMI', sub: 'EMI + Amortization Table', icon: Car, tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/12' },
    { id: 'fueltrip', cat: 'money', title: lang === 'si' ? 'ගමන් ඉන්ධන වියදම්' : 'Fuel Trip Cost', sub: 'Live /api/rates Auto-Sync', icon: Fuel, tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/12' },
    { id: 'goldpawum', cat: 'money', title: lang === 'si' ? 'රන් පවුම් & උකස්' : 'Gold Pawum & Pawn', sub: '24K/22K/21K/18K Live Rate', icon: Gem, tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/12' },
    { id: 'rates', cat: 'money', title: t.services.ratesTitle, sub: t.services.ratesSub, icon: Coins, tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/12' },
    { id: 'cv', cat: 'docs', title: '250-Template CV Builder', sub: '16 Layouts · HD A4 PDF', icon: FileText, tone: 'text-teal-600 dark:text-teal-400 bg-teal-500/12' },
    { id: 'singlish', cat: 'docs', title: lang === 'si' ? 'සිංග්ලිෂ් → යුනිකෝඩ්' : 'Singlish Converter', sub: 'Realtime Sinhala Unicode', icon: Languages, tone: 'text-primary bg-primary/12' },
    { id: 'letter', cat: 'docs', title: lang === 'si' ? 'නිල ලිපි සාදන්නා' : 'Official Letter Maker', sub: 'Cover, Leave, GN · A4 PDF', icon: FileSignature, tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/12' },
    { id: 'invoice', cat: 'docs', title: lang === 'si' ? 'Invoice & Quotation' : 'Free Invoice Maker', sub: 'A4 PDF + WhatsApp Summary', icon: ReceiptText, tone: 'text-teal-600 dark:text-teal-400 bg-teal-500/12' },
    { id: 'idphoto', cat: 'docs', title: 'Passport / NIC ID Photo', sub: '300 DPI 4×6 Print Sheet', icon: Camera, tone: 'text-violet-600 dark:text-violet-400 bg-violet-500/12' },
    { id: 'imgopt', cat: 'docs', title: 'Image Compress & Resize', sub: 'Private Browser Optimizer', icon: ImageDown, tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12' },
    { id: 'nic', cat: 'smart', title: 'SL NIC Decoder', sub: 'Old 9+V & New 12-Digit', icon: IdCard, tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/12' },
    { id: 'postal', cat: 'smart', title: 'SL Postal Code Finder', sub: 'All 25 Districts · 1-Tap Copy', icon: Mail, tone: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/12' },
    { id: 'land', cat: 'smart', title: lang === 'si' ? 'ඉඩම් & මුද්දර ගාස්තු' : 'Land & Stamp Duty', sub: 'Perch/Acre/Sq.ft + 3%/4%', icon: Ruler, tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12' },
    { id: 'age', cat: 'smart', title: lang === 'si' ? 'නිශ්චිත වයස් ගණකය' : 'Exact Age Calculator', sub: 'Exam Closing Date Ready', icon: Cake, tone: 'text-pink-600 dark:text-pink-400 bg-pink-500/12' },
    { id: 'qr', cat: 'smart', title: 'QR & WhatsApp Link', sub: 'Download QR + wa.me/94', icon: QrCode, tone: 'text-primary bg-primary/12' },
    { id: 'gpa', cat: 'smart', title: 'GPA & Exam Countdown', sub: '4.0 Scale + O/L A/L Timer', icon: GraduationCap, tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/12' },
    { id: 'holidays', cat: 'smart', title: t.services.holidaysTitle, sub: 'Google Live Holidays 2026/27', icon: CalendarDays, tone: 'text-teal-600 dark:text-teal-400 bg-teal-500/12' },
    { id: 'transport', cat: 'smart', title: t.services.transportTitle, sub: t.services.transportSub, icon: TrainFront, tone: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/12' },
    { id: 'calc', cat: 'ai', title: lang === 'si' ? 'කැල්කියුලේටරය' : 'Calculator', sub: 'Standard + History', icon: Calculator, tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/12' },
    { id: 'recipes', cat: 'ai', title: lang === 'si' ? 'ඉවුම් පිහුම් & බීම' : 'Recipes & Drinks', sub: 'SL + World + AI Chef', icon: UtensilsCrossed, tone: 'text-orange-600 dark:text-orange-400 bg-orange-500/12' },
    { id: 'stations', cat: 'ai', title: lang === 'si' ? 'EV & ඉන්ධන සිතියම' : 'EV & Fuel Map', sub: 'CEYPETCO, LIOC, Sinopec', icon: Fuel, tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/12' },
    { id: 'health', cat: 'ai', title: lang === 'si' ? 'රෝහල් & ෆාමසි' : 'Hospitals & Pharmacies', sub: 'Live Google Maps Check', icon: Hospital, tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12' },
    { id: 'sports', cat: 'ai', title: 'Multi-Sports Hub', sub: 'Cricket, Football, F1, NBA', icon: Trophy, tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/12' },
    { id: 'veg', cat: 'ai', title: t.services.vegTitle, sub: t.services.vegSub, icon: Sprout, tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12' },
    { id: 'lottery', cat: 'ai', title: t.services.lotteryTitle, sub: t.services.lotterySub, icon: Ticket, tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/12' },
    { id: 'blood', cat: 'ai', title: t.services.bloodTitle, sub: t.services.bloodSub, icon: Droplet, tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/12' },
    { id: 'docs', cat: 'gov', title: t.services.docsTitle, sub: t.services.docsSub, icon: ClipboardCheck, tone: 'text-slate-600 dark:text-slate-300 bg-slate-500/12' },
  ];

  const visibleTiles = tiles.filter((tile) => {
    if (catFilter !== 'all' && tile.cat !== catFilter) return false;
    const q = toolSearch.trim().toLowerCase();
    if (!q) return true;
    return `${tile.title} ${tile.sub} ${tile.id}`.toLowerCase().includes(q);
  });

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

        <Suspense fallback={<ToolLoader />}>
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
      {/* Prominent Offline Emergency SOS Card at the top of Services */}
      <button
        type="button"
        onClick={() => {
          setActiveTab('emergency');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="w-full text-left rounded-3xl bg-gradient-to-r from-rose-600 to-red-600 text-white p-4 sm:p-5 shadow-md flex items-center justify-between gap-3 active:scale-[0.985] transition-transform"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
            <PhoneCall className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-base sm:text-lg font-extrabold leading-tight">
              {lang === 'si'
                ? 'හදිසි ඇමතුම් (Offline SOS)'
                : lang === 'ta'
                ? 'அவசர அழைப்புகள் (Offline SOS)'
                : 'Emergency Contacts (Offline SOS)'}
            </div>
            <p className="text-xs sm:text-sm text-white/90 mt-0.5">
              {lang === 'si'
                ? '119 පොලීසිය • 1990 සුවසැරිය • 117 ආපදා • 110 ගිනි නිවීම'
                : lang === 'ta'
                ? '119 காவல்துறை • 1990 சுவசெரிய • 117 பேரிடர் • 110 தீயணைப்பு'
                : '119 Police • 1990 Suwaseriya • 117 DMC • 110 Fire'}
            </p>
          </div>
        </div>
        <span className="px-3.5 py-2 rounded-2xl bg-white text-rose-600 text-xs sm:text-sm font-extrabold shrink-0">
          {lang === 'si' ? 'විවෘත කරන්න' : lang === 'ta' ? 'திறக்க' : 'Open'}
        </span>
      </button>

      {/* Prominent SL Live AI Assistant Hub Card */}
      <div className="rounded-3xl bg-gradient-to-br from-teal-600 to-sky-700 text-white p-4 sm:p-5 shadow-md space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold leading-tight">
                {lang === 'si' ? 'SL Live AI සහායක (AI Assistant Hub)' : lang === 'ta' ? 'SL Live AI உதவியாளர்' : 'SL Live AI Assistant Hub'}
              </h2>
              <p className="text-[11px] text-white/85 mt-0.5">
                {lang === 'si' ? 'Groq • Gemini • Grok • DeepSeek • Live Sri Lanka Data' : 'Multi-Provider AI · Instant Live Sri Lanka Answers'}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleAiSubmit} className="flex gap-2">
          <input
            type="text"
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            placeholder={lang === 'si' ? 'ඕනෑම ප්‍රශ්නයක් මෙතැන ටයිප් කරන්න...' : lang === 'ta' ? 'எந்த கேள்வியையும் தட்டச்சு செய்யவும்...' : 'Ask anything about Sri Lanka...'}
            className="flex-1 rounded-2xl bg-white/15 border border-white/25 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-white/70 focus:outline-none focus:bg-white/20"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-2xl bg-white text-teal-700 text-xs font-extrabold inline-flex items-center gap-1.5 hover:bg-white/90 shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'si' ? 'අහන්න' : 'Ask'}</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {aiPrompts.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => openAiWithPrompt(chip)}
              className="px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold text-white hover:bg-white/25 transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-text">{t.services.title}</h2>
            <p className="text-xs text-muted mt-0.5">{t.services.subtitle} ({visibleTiles.length} tools)</p>
          </div>
          <div className="relative sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={toolSearch}
              onChange={(e) => setToolSearch(e.target.value)}
              placeholder={lang === 'si' ? 'සේවා සොයන්න...' : 'Search tools...'}
              className="w-full bg-surface-elevated border border-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
            />
          </div>
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCatFilter(c.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 border transition-colors ${
                catFilter === c.id ? 'bg-primary text-primary-fg border-primary' : 'bg-surface-elevated text-muted border-border hover:text-text'
              }`}
            >
              {c.label}
            </button>
          ))}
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
