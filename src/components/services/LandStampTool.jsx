import React, { useState } from 'react';
import { Ruler } from 'lucide-react';

export default function LandStampTool() {
  const [perches, setPerches] = useState(10);
  const [deedVal, setDeedVal] = useState(2500000);
  const [deedType, setDeedType] = useState('sale'); // 'sale' | 'gift'

  const p = Math.max(0, Number(perches) || 0);
  const sqft = p * 272.25;
  const sqm = sqft * 0.092903;
  const roods = p / 40;
  const acres = p / 160;
  const hectares = sqm / 10000;

  const val = Math.max(0, Number(deedVal) || 0);
  const stampDuty =
    deedType === 'gift'
      ? Math.round(Math.min(val, 50000) * 0.03 + Math.max(0, val - 50000) * 0.02)
      : Math.round(Math.min(val, 100000) * 0.03 + Math.max(0, val - 100000) * 0.04);

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <h3 className="text-base font-extrabold text-text flex items-center gap-2">
        <Ruler className="w-5 h-5 text-emerald-500" />
        <span>Land Area & Stamp Duty Calculator (ඉඩම් & මුද්දර ගාස්තු)</span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="space-y-1"><label className="font-bold text-muted">Area (Perches)</label><input type="number" min="0" value={perches} onChange={(e) => setPerches(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono font-bold text-text" /></div>
        <div className="space-y-1"><label className="font-bold text-muted">Deed Value (LKR)</label><input type="number" min="0" value={deedVal} onChange={(e) => setDeedVal(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono font-bold text-text" /></div>
        <div className="space-y-1">
          <label className="font-bold text-muted">Deed Type</label>
          <select value={deedType} onChange={(e) => setDeedType(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-bold text-text">
            <option value="sale">Sale Deed (3% / 4%)</option>
            <option value="gift">Gift Deed (3% / 2%)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Square Feet</div><div className="font-mono font-black text-text">{sqft.toLocaleString(undefined, { maximumFractionDigits: 1 })} sq.ft</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Square Meters</div><div className="font-mono font-black text-text">{sqm.toLocaleString(undefined, { maximumFractionDigits: 2 })} m²</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Roods</div><div className="font-mono font-black text-text">{roods.toFixed(3)}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Acres</div><div className="font-mono font-black text-text">{acres.toFixed(4)}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Hectares</div><div className="font-mono font-black text-text">{hectares.toFixed(5)}</div></div>
        <div className="rounded-2xl bg-emerald-500/12 border border-emerald-500/35 p-3"><div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Est. Stamp Duty</div><div className="font-mono text-base font-black text-emerald-600 dark:text-emerald-400">Rs. {stampDuty.toLocaleString()}</div></div>
      </div>
    </div>
  );
}
