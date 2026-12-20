import React, { useState } from 'react';
import { GraduationCap, Plus, Trash2 } from 'lucide-react';

const GRADE_PTS = { 'A+': 4.0, A: 4.0, 'A-': 3.7, 'B+': 3.3, B: 3.0, 'B-': 2.7, 'C+': 2.3, C: 2.0, 'C-': 1.7, 'D+': 1.3, D: 1.0, E: 0.0 };

export default function GpaExamTool() {
  const [rows, setRows] = useState([
    { name: 'Mathematics', credits: 3, grade: 'A' },
    { name: 'English', credits: 2, grade: 'B+' },
  ]);
  const [examName, setExamName] = useState('G.C.E. A/L Exam');
  const [examDate, setExamDate] = useState('2027-08-02');

  const totalCredits = rows.reduce((s, r) => s + (Number(r.credits) || 0), 0);
  const totalPts = rows.reduce((s, r) => s + (Number(r.credits) || 0) * (GRADE_PTS[r.grade] ?? 0), 0);
  const gpa = totalCredits > 0 ? totalPts / totalCredits : 0;

  const daysLeft = Math.max(0, Math.ceil((new Date(examDate) - new Date()) / 86400000));

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <h3 className="text-base font-extrabold text-text flex items-center gap-2">
        <GraduationCap className="w-5 h-5 text-indigo-500" />
        <span>4.0 GPA Calculator & Exam Countdown</span>
      </h3>

      <div className="rounded-2xl bg-indigo-500/10 border border-indigo-500/25 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs">
          <input value={examName} onChange={(e) => setExamName(e.target.value)} className="bg-surface border border-border rounded-xl px-2.5 py-1.5 font-bold text-text" />
          <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} className="bg-surface border border-border rounded-xl px-2.5 py-1.5 text-text" />
        </div>
        <div className="font-mono text-sm font-black text-indigo-600 dark:text-indigo-400">{daysLeft} days left</div>
      </div>

      <div className="space-y-2 text-xs">
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-center">
            <input value={r.name} onChange={(e) => setRows((p) => p.map((x, idx) => idx === i ? { ...x, name: e.target.value } : x))} placeholder="Subject" className="col-span-6 bg-surface-elevated border border-border rounded-lg px-2.5 py-1.5 text-text" />
            <input type="number" min="1" max="10" value={r.credits} onChange={(e) => setRows((p) => p.map((x, idx) => idx === i ? { ...x, credits: e.target.value } : x))} className="col-span-2 bg-surface-elevated border border-border rounded-lg px-2 py-1.5 font-mono text-text" />
            <select value={r.grade} onChange={(e) => setRows((p) => p.map((x, idx) => idx === i ? { ...x, grade: e.target.value } : x))} className="col-span-3 bg-surface-elevated border border-border rounded-lg px-2 py-1.5 font-bold text-text">
              {Object.keys(GRADE_PTS).map((g) => <option key={g} value={g}>{g} ({GRADE_PTS[g]})</option>)}
            </select>
            <button onClick={() => setRows((p) => p.filter((_, idx) => idx !== i))} className="col-span-1 text-rose-500 flex justify-center"><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        ))}
        <div className="flex items-center justify-between pt-2">
          <button onClick={() => setRows((p) => [...p, { name: '', credits: 3, grade: 'A' }])} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary/12 text-primary font-bold"><Plus className="w-3.5 h-3.5" /> Add Subject</button>
          <div className="px-4 py-2 rounded-2xl bg-primary/12 border border-primary/35 font-mono text-base font-black text-primary">GPA: {gpa.toFixed(2)} / 4.00</div>
        </div>
      </div>
    </div>
  );
}
