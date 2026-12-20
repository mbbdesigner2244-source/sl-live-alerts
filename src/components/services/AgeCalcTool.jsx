import React, { useState } from 'react';
import { Cake } from 'lucide-react';

export default function AgeCalcTool() {
  const [dob, setDob] = useState('1998-05-15');
  const [target, setTarget] = useState(new Date().toISOString().slice(0, 10));

  const d1 = new Date(dob);
  const d2 = new Date(target);
  let y = d2.getFullYear() - d1.getFullYear();
  let m = d2.getMonth() - d1.getMonth();
  let d = d2.getDate() - d1.getDate();
  if (d < 0) {
    m--;
    d += new Date(d2.getFullYear(), d2.getMonth(), 0).getDate();
  }
  if (m < 0) {
    y--;
    m += 12;
  }

  const nextBday = new Date(d2.getFullYear(), d1.getMonth(), d1.getDate());
  if (nextBday < d2) nextBday.setFullYear(d2.getFullYear() + 1);
  const daysToNext = Math.ceil((nextBday - d2) / 86400000);

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <h3 className="text-base font-extrabold text-text flex items-center gap-2">
        <Cake className="w-5 h-5 text-pink-500" />
        <span>Exact Age Calculator (නිශ්චිත වයස් ගණකය)</span>
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="space-y-1"><label className="font-bold text-muted">Date of Birth</label><input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-bold text-text" /></div>
        <div className="space-y-1"><label className="font-bold text-muted">Target Date (e.g. Exam Closing Date)</label><input type="date" value={target} onChange={(e) => setTarget(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-bold text-text" /></div>
      </div>
      {!Number.isNaN(y) && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-2xl bg-primary/12 border border-primary/35 p-3"><div className="text-[10px] font-bold text-primary">Years</div><div className="font-mono text-xl font-black text-primary">{y}</div></div>
          <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Months</div><div className="font-mono text-xl font-black text-text">{m}</div></div>
          <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Days</div><div className="font-mono text-xl font-black text-text">{d}</div></div>
          <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Next Birthday</div><div className="font-mono text-xl font-black text-pink-500">{daysToNext}d</div></div>
        </div>
      )}
    </div>
  );
}
