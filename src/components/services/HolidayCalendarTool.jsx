import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock, Sunrise, Sunset } from 'lucide-react';
import { pickText } from '../../i18n/translations';

// Official Sri Lanka Poya, Public, Bank & Mercantile Holidays (2026 & 2027)
const HOLIDAYS = [
  // 2026 (Key/Late year)
  { date: '2026-01-03', type: 'poya', name: { si: 'දුරුතු පෝය', en: 'Duruthu Poya', ta: 'துருது பௌர்ணமி' } },
  { date: '2026-01-15', type: 'mercantile', name: { si: 'තෛපොංගල් දිනය', en: 'Tamil Thai Pongal Day', ta: 'தைப்பொங்கல்' } },
  { date: '2026-02-01', type: 'poya', name: { si: 'නවම් පෝය', en: 'Navam Poya', ta: 'நவம் பௌர்ணமி' } },
  { date: '2026-02-04', type: 'mercantile', name: { si: 'ජාතික නිදහස් දිනය', en: 'Independence Day', ta: 'சுதந்திர தினம்' } },
  { date: '2026-03-02', type: 'poya', name: { si: 'මැදින් පෝය', en: 'Medin Poya', ta: 'மெதின் பௌர்ணமி' } },
  { date: '2026-04-01', type: 'poya', name: { si: 'බක් පෝය', en: 'Bak Poya', ta: 'பக் பௌர்ணமி' } },
  { date: '2026-04-13', type: 'mercantile', name: { si: 'අලුත් අවුරුදු පෙර දිනය', en: 'Sinhala & Tamil New Year Eve', ta: 'புத்தாண்டு முன் தினம்' } },
  { date: '2026-04-14', type: 'mercantile', name: { si: 'අලුත් අවුරුදු දිනය', en: 'Sinhala & Tamil New Year Day', ta: 'புத்தாண்டு தினம்' } },
  { date: '2026-05-01', type: 'poya', name: { si: 'වෙසක් පෝය / කම්කරු දිනය', en: 'Vesak Poya & May Day', ta: 'வெசாக் & மே தினம்' } },
  { date: '2026-05-30', type: 'poya', name: { si: 'පොසොන් පෝය', en: 'Poson Poya', ta: 'பொசன் பௌர்ணமி' } },
  { date: '2026-06-29', type: 'poya', name: { si: 'ඇසළ පෝය', en: 'Esala Poya', ta: 'எசல பௌர்ணமி' } },
  { date: '2026-07-29', type: 'poya', name: { si: 'නිකිණි පෝය', en: 'Nikini Poya', ta: 'நிக்கினி பௌர்ணமி' } },
  { date: '2026-08-27', type: 'poya', name: { si: 'බිනර පෝය', en: 'Binara Poya', ta: 'பினர பௌர்ணமி' } },
  { date: '2026-09-26', type: 'poya', name: { si: 'වප් පෝය', en: 'Vap Poya', ta: 'வப் பௌர்ணமி' } },
  { date: '2026-10-25', type: 'poya', name: { si: 'ඉල් පෝය', en: 'Il Poya', ta: 'இல் பௌர்ணமி' } },
  { date: '2026-11-08', type: 'bank', name: { si: 'දීපවාලි උත්සව දිනය', en: 'Deepavali Day', ta: 'தீபாவளி' } },
  { date: '2026-12-23', type: 'poya', name: { si: 'උඳුවප් පුර පසළොස්වක පෝය', en: 'Unduvap Full Moon Poya', ta: 'உந்துவப் பௌர்ணமி' } },
  { date: '2026-12-25', type: 'mercantile', name: { si: 'නත්තල් දිනය', en: 'Christmas Day', ta: 'நத்தார் தினம்' } },

  // 2027 (All 12 Poya + Official Holidays)
  { date: '2027-01-15', type: 'mercantile', name: { si: 'තෛපොංගල් දිනය', en: 'Tamil Thai Pongal Day', ta: 'தைப்பொங்கல்' } },
  { date: '2027-01-22', type: 'poya', name: { si: 'දුරුතු පෝය', en: 'Duruthu Full Moon Poya', ta: 'துருது பௌர்ணமி' } },
  { date: '2027-02-04', type: 'mercantile', name: { si: 'ජාතික නිදහස් දිනය', en: 'Independence Day', ta: 'சுதந்திர தினம்' } },
  { date: '2027-02-20', type: 'poya', name: { si: 'නවම් පෝය', en: 'Navam Full Moon Poya', ta: 'நவம் பௌர்ணமி' } },
  { date: '2027-03-06', type: 'bank', name: { si: 'මහා ශිව රාත්‍රී', en: 'Maha Sivarathri', ta: 'மகா சிவராத்திரி' } },
  { date: '2027-03-10', type: 'public', name: { si: 'ඊදුල් ෆිතර් (රාමසාන්)', en: 'Id-Ul-Fitr (Ramazan)', ta: 'ஈதுல் பித்ர்' } },
  { date: '2027-03-22', type: 'poya', name: { si: 'මැදින් පෝය', en: 'Medin Full Moon Poya', ta: 'மெதின் பௌர்ணமி' } },
  { date: '2027-03-26', type: 'bank', name: { si: 'මහ සිකුරාදා', en: 'Good Friday', ta: 'புனித வெள்ளி' } },
  { date: '2027-04-13', type: 'mercantile', name: { si: 'අලුත් අවුරුදු පෙර දිනය', en: 'New Year Eve', ta: 'புத்தாண்டு முன் தினம்' } },
  { date: '2027-04-14', type: 'mercantile', name: { si: 'අලුත් අවුරුදු දිනය', en: 'New Year Day', ta: 'புத்தாண்டு தினம்' } },
  { date: '2027-04-20', type: 'poya', name: { si: 'බක් පෝය', en: 'Bak Full Moon Poya', ta: 'பக் பௌர்ணமி' } },
  { date: '2027-05-01', type: 'mercantile', name: { si: 'ලෝක කම්කරු දිනය', en: 'May Day', ta: 'மே தினம்' } },
  { date: '2027-05-17', type: 'public', name: { si: 'ඊදුල් අල්හා (හජ්ජි)', en: 'Id-Ul-Alha (Hadji)', ta: 'ஹஜ்ஜுப் பெருநாள்' } },
  { date: '2027-05-20', type: 'poya', name: { si: 'වෙසක් පෝය', en: 'Vesak Full Moon Poya', ta: 'வெசாக் பௌர்ணமி' } },
  { date: '2027-05-21', type: 'mercantile', name: { si: 'වෙසක් පසු දිනය', en: 'Day Following Vesak', ta: 'வெசாக் மறுநாள்' } },
  { date: '2027-06-18', type: 'poya', name: { si: 'පොසොන් පෝය', en: 'Poson Full Moon Poya', ta: 'பொசன் பௌர்ணமி' } },
  { date: '2027-07-18', type: 'poya', name: { si: 'ඇසළ පෝය', en: 'Esala Full Moon Poya', ta: 'எசல பௌர்ணமி' } },
  { date: '2027-08-16', type: 'poya', name: { si: 'නිකිණි පෝය / මිලාද්-උන්-නබි', en: 'Nikini Poya & Milad-Un-Nabi', ta: 'நிக்கினி & மீலாதுன் நபி' } },
  { date: '2027-09-15', type: 'poya', name: { si: 'බිනර පෝය', en: 'Binara Full Moon Poya', ta: 'பினர பௌர்ணமி' } },
  { date: '2027-10-14', type: 'poya', name: { si: 'වප් පෝය', en: 'Vap Full Moon Poya', ta: 'வப் பௌர்ணமி' } },
  { date: '2027-10-29', type: 'bank', name: { si: 'දීපවාලි උත්සව දිනය', en: 'Deepavali Festival', ta: 'தீபாவளி' } },
  { date: '2027-11-13', type: 'poya', name: { si: 'ඉල් පෝය', en: 'Il Full Moon Poya', ta: 'இல் பௌர்ணமி' } },
  { date: '2027-12-13', type: 'poya', name: { si: 'උඳුවප් පෝය', en: 'Unduvap Full Moon Poya', ta: 'உந்துவப் பௌர்ணமி' } },
  { date: '2027-12-25', type: 'mercantile', name: { si: 'නත්තල් දිනය', en: 'Christmas Day', ta: 'நத்தார் தினம்' } },
];

const TYPE_STYLE = {
  poya: 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40',
  mercantile: 'bg-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-500/40',
  bank: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40',
  public: 'bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-500/40',
};

const RAHU_WEEK = [
  { day: { si: 'ඉරිදා', en: 'Sunday', ta: 'ஞாயிறு' }, time: '04:30 PM – 06:00 PM' },
  { day: { si: 'සඳුදා', en: 'Monday', ta: 'திங்கள்' }, time: '07:30 AM – 09:00 AM' },
  { day: { si: 'අඟහරුවාදා', en: 'Tuesday', ta: 'செவ்வாய்' }, time: '03:00 PM – 04:30 PM' },
  { day: { si: 'බදාදා', en: 'Wednesday', ta: 'புதன்' }, time: '12:00 PM – 01:30 PM' },
  { day: { si: 'බ්‍රහස්පතින්දා', en: 'Thursday', ta: 'வியாழன்' }, time: '01:30 PM – 03:00 PM' },
  { day: { si: 'සිකුරාදා', en: 'Friday', ta: 'வெள்ளி' }, time: '10:30 AM – 12:00 PM' },
  { day: { si: 'සෙනසුරාදා', en: 'Saturday', ta: 'சனி' }, time: '09:00 AM – 10:30 AM' },
];

export default function HolidayCalendarTool({ lang }) {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(11); // Dec 2026 (0-indexed)
  const [selectedHoliday, setSelectedHoliday] = useState(null);

  const monthHolidays = useMemo(() => {
    const map = {};
    for (const h of HOLIDAYS) {
      const [y, m, d] = h.date.split('-').map(Number);
      if (y === year && m - 1 === month) {
        map[d] = h;
      }
    }
    return map;
  }, [year, month]);

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = new Date(year, month, 1).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta) => {
    let m = month + delta;
    let y = year;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    if (y >= 2026 && y <= 2027) {
      setYear(y);
      setMonth(m);
      setSelectedHoliday(null);
    }
  };

  const todayRahu = RAHU_WEEK[new Date().getDay()];

  return (
    <div className="space-y-4">
      {/* Today's Rahu & Sun times */}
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

      {/* Interactive Month-by-Month Calendar (2026 & 2027) */}
      <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between">
          <button
            onClick={() => shiftMonth(-1)}
            disabled={year === 2026 && month === 0}
            className="p-2 rounded-xl bg-surface-elevated border border-border disabled:opacity-30"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h3 className="text-sm sm:text-base font-extrabold text-text flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-primary" />
            <span>{monthLabel}</span>
          </h3>
          <button
            onClick={() => shiftMonth(1)}
            disabled={year === 2027 && month === 11}
            className="p-2 rounded-xl bg-surface-elevated border border-border disabled:opacity-30"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-muted">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-1">{d}</div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstWeekday }).map((_, i) => (
            <div key={`e-${i}`} className="h-10" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const hol = monthHolidays[day];
            const isToday =
              new Date().getFullYear() === year &&
              new Date().getMonth() === month &&
              new Date().getDate() === day;

            return (
              <button
                key={day}
                onClick={() => hol && setSelectedHoliday(hol)}
                className={`h-10 rounded-xl text-xs font-bold flex items-center justify-center border transition-all ${
                  hol
                    ? `${TYPE_STYLE[hol.type]} cursor-pointer hover:scale-105`
                    : isToday
                    ? 'bg-primary text-primary-fg border-primary'
                    : 'bg-surface-elevated/60 text-text border-transparent'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* Selected Holiday Detail */}
        {selectedHoliday && (
          <div className={`rounded-2xl border p-3 text-xs space-y-0.5 ${TYPE_STYLE[selectedHoliday.type]}`}>
            <div className="font-extrabold">{pickText(selectedHoliday.name, lang)}</div>
            <div className="font-mono text-[11px] opacity-80">
              {selectedHoliday.date} • {selectedHoliday.type.toUpperCase()}
            </div>
          </div>
        )}

        {/* Color Legend */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border/60 text-[10px] font-bold text-muted">
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Poya</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Public/Bank/Merc</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Bank</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Public</span>
        </div>
      </div>
    </div>
  );
}
