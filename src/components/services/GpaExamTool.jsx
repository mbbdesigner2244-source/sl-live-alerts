import React, { useEffect, useState } from 'react';
import { GraduationCap, Plus, Trash2, Clock, Calendar } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const GRADE_PTS = {
  'A+': 4.0,
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  'C-': 1.7,
  'D+': 1.3,
  D: 1.0,
  E: 0.0,
};

// Official 2027 Sri Lanka Department of Examinations Dates (+05:30 Sri Lanka Time)
const OFFICIAL_EXAMS = [
  {
    id: 'grade5-2027',
    iso: '2027-08-01T09:30:00+05:30',
    accent: 'from-amber-500/15 to-orange-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300',
    badge: { si: 'නිල දිනය', en: 'Official', ta: 'அதிகாரப்பூர்வ' },
    title: {
      si: '5 ශ්‍රේණිය ශිෂ්‍යත්ව විභාගය 2027',
      en: 'Grade 5 Scholarship Exam 2027',
      ta: 'தரம் 5 புலமைப்பரிசில் தேர்வு 2027',
    },
    dateLabel: {
      si: '2027 අගෝස්තු 01 ඉරිදා · පෙ.ව. 09:30',
      en: 'Sun, 01 Aug 2027 · 09:30 AM',
      ta: 'ஞாயிறு, 01 ஆகஸ்ட் 2027 · மு.ப 09:30',
    },
  },
  {
    id: 'al-2027',
    iso: '2027-08-03T08:30:00+05:30',
    accent: 'from-indigo-500/15 to-sky-500/10 border-indigo-500/30 text-indigo-700 dark:text-indigo-300',
    badge: { si: 'නිල දිනය', en: 'Official', ta: 'அதிகாரப்பூர்வ' },
    title: {
      si: 'අ.පො.ස. උසස් පෙළ විභාගය 2027 (A/L)',
      en: 'G.C.E. A/L Examination 2027',
      ta: 'க.பொ.த. உயர்தரப் பரீட்சை 2027 (A/L)',
    },
    dateLabel: {
      si: '2027 අගෝස්තු 03 – 28 · පෙ.ව. 08:30',
      en: '03 – 28 Aug 2027 · 08:30 AM',
      ta: '03 – 28 ஆகஸ்ட் 2027 · மு.ப 08:30',
    },
  },
  {
    id: 'git-2027',
    iso: '2027-10-24T08:30:00+05:30',
    accent: 'from-teal-500/15 to-cyan-500/10 border-teal-500/30 text-teal-700 dark:text-teal-300',
    badge: { si: 'නිල දිනය', en: 'Official', ta: 'அதிகாரப்பூர்வ' },
    title: {
      si: 'සාමාන්‍ය තොරතුරු තාක්ෂණ විභාගය 2027 (GIT)',
      en: 'General Information Technology 2027 (GIT)',
      ta: 'பொது தகவல் தொழில்நுட்பப் பரீட்சை 2027 (GIT)',
    },
    dateLabel: {
      si: '2027 ඔක්තෝබර් 24 · පෙ.ව. 08:30',
      en: '24 Oct 2027 · 08:30 AM',
      ta: '24 அக்டோபர் 2027 · மு.ப 08:30',
    },
  },
  {
    id: 'ol-2027',
    iso: '2027-12-07T08:30:00+05:30',
    accent: 'from-rose-500/15 to-pink-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300',
    badge: { si: 'නිල දිනය', en: 'Official', ta: 'அதிகாரப்பூர்வ' },
    title: {
      si: 'අ.පො.ස. සාමාන්‍ය පෙළ විභාගය 2027 (O/L)',
      en: 'G.C.E. O/L Examination 2027',
      ta: 'க.பொ.த. சாதாரண தரப் பரீட்சை 2027 (O/L)',
    },
    dateLabel: {
      si: '2027 දෙසැම්බර් 07 – 17 · පෙ.ව. 08:30',
      en: '07 – 17 Dec 2027 · 08:30 AM',
      ta: '07 – 17 டிசம்பர் 2027 · மு.ப 08:30',
    },
  },
];

const CUSTOM_KEY = 'sl_private_custom_exams_v1';
const LEGACY_KEY = 'sl_custom_exams_v1';

function formatDisplayTime(timeStr = '08:30', lang = 'si') {
  const [hRaw, mRaw] = String(timeStr || '08:30').split(':');
  const h = Number(hRaw);
  const m = Number(mRaw);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return timeStr;
  const isPm = h >= 12;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const hh = String(h12).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  if (lang === 'si') return `${isPm ? 'ප.ව.' : 'පෙ.ව.'} ${hh}:${mm}`;
  if (lang === 'ta') return `${isPm ? 'பி.ப' : 'மு.ப'} ${hh}:${mm}`;
  return `${hh}:${mm} ${isPm ? 'PM' : 'AM'}`;
}

function computeRemaining(targetIso) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return { days, hours, mins, secs, done: diff === 0 };
}

/**
 * Isolated 1-second live ticking countdown card so the rest of the app NEVER re-renders.
 */
const ExamCountdownCard = React.memo(function ExamCountdownCard({
  title,
  dateLabel,
  targetIso,
  accent,
  badgeText,
  lang,
  onDelete,
}) {
  const [left, setLeft] = useState(() => computeRemaining(targetIso));

  useEffect(() => {
    setLeft(computeRemaining(targetIso));
    const timer = setInterval(() => {
      if (!document.hidden) setLeft(computeRemaining(targetIso));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  const units = [
    { val: left.days, label: lang === 'si' ? 'දින' : lang === 'ta' ? 'நாள்' : 'Days' },
    { val: String(left.hours).padStart(2, '0'), label: lang === 'si' ? 'පැය' : lang === 'ta' ? 'மணி' : 'Hrs' },
    { val: String(left.mins).padStart(2, '0'), label: lang === 'si' ? 'මිනිත්තු' : lang === 'ta' ? 'நிமி' : 'Min' },
    { val: String(left.secs).padStart(2, '0'), label: lang === 'si' ? 'තත්පර' : lang === 'ta' ? 'வி' : 'Sec' },
  ];

  return (
    <div className={`rounded-3xl bg-gradient-to-br border p-4 space-y-3 shadow-sm ${accent}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            {badgeText && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-surface/80 border border-current/20">
                {badgeText}
              </span>
            )}
          </div>
          <h4 className="text-sm sm:text-base font-extrabold text-text mt-1 leading-snug">{title}</h4>
          <p className="text-[11px] sm:text-xs text-muted flex items-center gap-1 mt-0.5">
            <Calendar className="w-3 h-3 shrink-0" />
            <span>{dateLabel}</span>
          </p>
        </div>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label="Remove exam"
            className="p-1.5 rounded-xl bg-surface/80 text-rose-500 hover:bg-rose-500/15 shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {left.done ? (
        <div className="rounded-2xl bg-surface/80 py-2.5 text-center text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
          {lang === 'si' ? 'විභාග දිනය උදා වී ඇත! සුබ පැතුම්!' : lang === 'ta' ? 'தேர்வு நாள் வந்துவிட்டது!' : 'Exam day has arrived! Good luck!'}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-1.5">
          {units.map((u) => (
            <div
              key={u.label}
              className="rounded-2xl bg-surface/85 border border-border/60 py-2 px-1 text-center"
            >
              <div className="font-mono text-lg sm:text-xl font-black text-text leading-none">
                {u.val}
              </div>
              <div className="text-[10px] font-bold text-muted mt-1">{u.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

export default function GpaExamTool() {
  const { lang } = useApp();
  const [subTab, setSubTab] = useState('countdown'); // 'countdown' | 'gpa'

  // 100% private device-only custom exams persisted in localStorage (lazy init prevents empty overwrite!)
  const [customExams, setCustomExams] = useState(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_KEY) ?? localStorage.getItem(LEGACY_KEY) ?? '[]';
      const saved = JSON.parse(raw);
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('08:30');

  // GPA calculator rows
  const [rows, setRows] = useState([
    { name: lang === 'si' ? 'ගණිතය' : 'Mathematics', credits: 3, grade: 'A' },
    { name: lang === 'si' ? 'ඉංග්‍රීසි' : 'English', credits: 2, grade: 'B+' },
  ]);

  const totalCredits = rows.reduce((s, r) => s + (Number(r.credits) || 0), 0);
  const totalPts = rows.reduce((s, r) => s + (Number(r.credits) || 0) * (GRADE_PTS[r.grade] ?? 0), 0);
  const gpa = totalCredits > 0 ? totalPts / totalCredits : 0;

  const handleAddExam = (e) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title || !newDate) return;
    const safeTime = /^\d{2}:\d{2}$/.test(newTime) ? newTime : '08:30';
    const item = {
      id: `custom-${Date.now()}`,
      title,
      date: newDate,
      time: safeTime,
      iso: `${newDate}T${safeTime}:00+05:30`,
      dateLabel: `${newDate} · ${safeTime}`,
    };
    const next = [...customExams, item];
    setCustomExams(next);
    try {
      localStorage.setItem(CUSTOM_KEY, JSON.stringify(next));
    } catch {}
    setNewTitle('');
    setNewDate('');
    setNewTime('08:30');
    setShowAdd(false);
  };

  const handleDeleteCustom = (id) => {
    const next = customExams.filter((x) => x.id !== id);
    setCustomExams(next);
    try {
      localStorage.setItem(CUSTOM_KEY, JSON.stringify(next));
    } catch {}
  };

  return (
    <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-4 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <h3 className="text-base sm:text-lg font-extrabold text-text flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-indigo-500 shrink-0" />
          <span>
            {lang === 'si'
              ? 'විභාග දින ගණනය & GPA'
              : lang === 'ta'
              ? 'தேர்வு எண்ணிக்கை & GPA'
              : 'Exam Countdowns & GPA'}
          </span>
        </h3>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-surface-elevated border border-border shrink-0">
          <button
            type="button"
            onClick={() => setSubTab('countdown')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${
              subTab === 'countdown' ? 'bg-primary text-primary-fg shadow-sm' : 'text-muted hover:text-text'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{lang === 'si' ? 'විභාග දින' : lang === 'ta' ? 'தேர்வுகள்' : 'Countdowns'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('gpa')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${
              subTab === 'gpa' ? 'bg-primary text-primary-fg shadow-sm' : 'text-muted hover:text-text'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{lang === 'si' ? '4.0 GPA ගණකය' : lang === 'ta' ? '4.0 GPA' : '4.0 GPA'}</span>
          </button>
        </div>
      </div>

      {subTab === 'countdown' ? (
        <div className="space-y-3.5">
          <p className="text-xs text-muted">
            {lang === 'si'
              ? 'ශ්‍රී ලංකා විභාග දෙපාර්තමේන්තුවේ නිල 2027 දින (ශ්‍රී ලංකා වේලාව +05:30)'
              : lang === 'ta'
              ? 'இலங்கைப் பரீட்சைத் திணைக்களத்தின் அதிகாரப்பூர்வ 2027 தேதிகள் (+05:30)'
              : 'Official 2027 Department of Examinations dates (Sri Lanka Time +05:30)'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {OFFICIAL_EXAMS.map((ex) => (
              <ExamCountdownCard
                key={ex.id}
                title={ex.title[lang] || ex.title.en}
                dateLabel={ex.dateLabel[lang] || ex.dateLabel.en}
                targetIso={ex.iso}
                accent={ex.accent}
                badgeText={ex.badge[lang] || ex.badge.en}
                lang={lang}
              />
            ))}

            {customExams.map((ex) => {
              const displayTime = formatDisplayTime(ex.time || '08:30', lang);
              const displayDate = ex.date
                ? `${ex.date} · ${displayTime}`
                : ex.dateLabel || displayTime;
              return (
                <ExamCountdownCard
                  key={ex.id}
                  title={ex.title}
                  dateLabel={displayDate}
                  targetIso={ex.iso}
                  accent="from-sky-500/15 to-blue-500/10 border-sky-500/30 text-sky-700 dark:text-sky-300"
                  badgeText={
                    lang === 'si'
                      ? '🔒 පුද්ගලිකයි (මෙම දුරකථනයේ පමණයි)'
                      : lang === 'ta'
                      ? '🔒 தனிப்பட்டது · இந்த சாதனத்தில் மட்டும்'
                      : '🔒 Private · This device only'
                  }
                  lang={lang}
                  onDelete={() => handleDeleteCustom(ex.id)}
                />
              );
            })}
          </div>

          {!showAdd ? (
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-primary/12 border border-primary/25 text-primary text-xs sm:text-sm font-extrabold hover:bg-primary/18 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>
                {lang === 'si'
                  ? 'මගේ විභාගයක් එකතු කරන්න'
                  : lang === 'ta'
                  ? 'என் தேர்வைச் சேர்க்க'
                  : 'Add My Own Exam'}
              </span>
            </button>
          ) : (
            <form
              onSubmit={handleAddExam}
              className="rounded-2xl bg-surface-elevated border border-border p-3.5 space-y-3"
            >
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-muted">
                  {lang === 'si' ? 'විභාගයේ නම' : lang === 'ta' ? 'தேர்வின் பெயர்' : 'Exam Name'}
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={
                    lang === 'si'
                      ? 'උදා: IELTS, ICBT, Driving Exam'
                      : lang === 'ta'
                      ? 'எ.கா: IELTS, ICBT'
                      : 'e.g. IELTS, ICBT, Driving Exam'
                  }
                  className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs sm:text-sm text-text focus:outline-none focus:border-primary"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-muted">
                    {lang === 'si' ? 'දිනය' : lang === 'ta' ? 'தேதி' : 'Date'}
                  </label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs sm:text-sm text-text focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-muted">
                    {lang === 'si' ? 'වේලාව' : lang === 'ta' ? 'நேரம்' : 'Time'}
                  </label>
                  <input
                    type="time"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs sm:text-sm text-text focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <p className="text-[11px] text-muted font-medium">
                {lang === 'si'
                  ? '🔒 මෙය ඔබේ දුරකථනයේ පමණක් සුරැකේ — වෙනත් කිසිවෙකුට නොපෙනේ.'
                  : lang === 'ta'
                  ? '🔒 இது உங்கள் சாதனத்தில் மட்டுமே சேமிக்கப்படும் — வேறு யாருக்கும் தெரியாது.'
                  : '🔒 Saved privately on this device only — never uploaded or visible to others.'}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-primary text-primary-fg text-xs font-extrabold"
                >
                  {lang === 'si' ? 'සුරකින්න' : lang === 'ta' ? 'சேமிக்க' : 'Save Exam'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-3 py-2 rounded-xl bg-surface border border-border text-xs font-bold text-muted"
                >
                  {lang === 'si' ? 'අවලංගු කරන්න' : lang === 'ta' ? 'ரத்து' : 'Cancel'}
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="space-y-2.5 text-xs sm:text-sm">
          <div className="grid grid-cols-12 gap-2 text-[11px] font-bold text-muted px-1">
            <span className="col-span-6">
              {lang === 'si' ? 'විෂය' : lang === 'ta' ? 'பாடம்' : 'Subject'}
            </span>
            <span className="col-span-2 text-center">
              {lang === 'si' ? 'ක්‍රෙඩිට්' : lang === 'ta' ? 'கிரெடிட்' : 'Credits'}
            </span>
            <span className="col-span-3">
              {lang === 'si' ? 'සාමාර්ථය' : lang === 'ta' ? 'தரம்' : 'Grade'}
            </span>
            <span className="col-span-1" />
          </div>

          {rows.map((r, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <input
                value={r.name}
                onChange={(e) =>
                  setRows((p) => p.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))
                }
                placeholder={lang === 'si' ? 'විෂයයේ නම' : lang === 'ta' ? 'பாடப் பெயர்' : 'Subject'}
                className="col-span-6 bg-surface-elevated border border-border rounded-xl px-2.5 py-2 text-text"
              />
              <input
                type="number"
                min="1"
                max="10"
                value={r.credits}
                onChange={(e) =>
                  setRows((p) => p.map((x, idx) => (idx === i ? { ...x, credits: e.target.value } : x)))
                }
                className="col-span-2 bg-surface-elevated border border-border rounded-xl px-2 py-2 font-mono text-text text-center"
              />
              <select
                value={r.grade}
                onChange={(e) =>
                  setRows((p) => p.map((x, idx) => (idx === i ? { ...x, grade: e.target.value } : x)))
                }
                className="col-span-3 bg-surface-elevated border border-border rounded-xl px-2 py-2 font-bold text-text"
              >
                {Object.keys(GRADE_PTS).map((g) => (
                  <option key={g} value={g}>
                    {g} ({GRADE_PTS[g]})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setRows((p) => p.filter((_, idx) => idx !== i))}
                className="col-span-1 text-rose-500 flex justify-center p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border/60">
            <button
              type="button"
              onClick={() => setRows((p) => [...p, { name: '', credits: 3, grade: 'A' }])}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary/12 text-primary font-bold text-xs sm:text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>
                {lang === 'si' ? 'විෂයක් එකතු කරන්න' : lang === 'ta' ? 'பாடம் சேர்க்க' : 'Add Subject'}
              </span>
            </button>
            <div className="px-4 py-2 rounded-2xl bg-primary/12 border border-primary/35 font-mono text-base font-black text-primary">
              GPA: {gpa.toFixed(2)} / 4.00
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
