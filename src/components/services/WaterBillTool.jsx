import React, { useState } from 'react';
import { Droplets } from 'lucide-react';
import { calculateWater2026 } from '../../utils/slCalculators';

export default function WaterBillTool({ lang = 'si' }) {
  const [units, setUnits] = useState(22);
  const [sewerage, setSewerage] = useState(false);
  const res = calculateWater2026(units, sewerage);

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <div>
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <Droplets className="w-5 h-5 text-cyan-500" />
          <span>{lang === 'si' ? 'NWSDB ජල බිල්පත් ගණකය (ගැසට් 2398/19)' : lang === 'ta' ? 'NWSDB நீர் கட்டணக் கணிப்பான்' : 'NWSDB Water Bill Calculator (Gazette 2398/19)'}</span>
        </h3>
        <p className="text-xs text-muted mt-0.5">Official cascading domestic blocks + Service charge + optional Sewerage uplift</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-text">{lang === 'si' ? 'මාසික ජල ඒකක (Units / m³)' : 'Monthly Water Units (m³)'}</label>
          <input type="number" min="0" max="300" value={units} onChange={(e) => setUnits(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono font-extrabold text-text" />
          <input type="range" min="0" max="100" value={Math.min(100, Number(units) || 0)} onChange={(e) => setUnits(e.target.value)} className="w-full accent-cyan-500" />
        </div>
        <label className="flex items-center gap-2.5 rounded-2xl bg-surface-elevated border border-border p-3 cursor-pointer text-xs font-bold text-text">
          <input type="checkbox" checked={sewerage} onChange={(e) => setSewerage(e.target.checked)} className="w-4 h-4 accent-cyan-500" />
          <span>{lang === 'si' ? 'මලපවහන සේවා ගාස්තුව (+25% Sewerage)' : 'Include Sewerage Uplift (+25%)'}</span>
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Usage</div><div className="font-mono text-sm font-extrabold text-text">Rs. {res.usageCharge.toLocaleString('en-LK', { minimumFractionDigits: 2 })}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Service Charge</div><div className="font-mono text-sm font-extrabold text-text">Rs. {res.serviceCharge.toLocaleString('en-LK', { minimumFractionDigits: 2 })}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Sewerage</div><div className="font-mono text-sm font-extrabold text-text">Rs. {res.sewerage.toLocaleString('en-LK', { minimumFractionDigits: 2 })}</div></div>
        <div className="rounded-2xl bg-cyan-500/12 border border-cyan-500/35 p-3"><div className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400">Total Bill</div><div className="font-mono text-base font-black text-cyan-600 dark:text-cyan-400">Rs. {res.total.toLocaleString('en-LK', { minimumFractionDigits: 2 })}</div></div>
      </div>

      <div className="rounded-2xl border border-border overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-elevated text-[10px] font-extrabold uppercase text-muted">
            <tr><th className="px-3 py-2">Block</th><th className="px-3 py-2 text-right">Units</th><th className="px-3 py-2 text-right">Rate</th><th className="px-3 py-2 text-right">Amount</th></tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {res.breakdown.map((b, i) => (
              <tr key={i}><td className="px-3 py-2 font-bold text-text">{b.label}</td><td className="px-3 py-2 text-right font-mono">{b.units}</td><td className="px-3 py-2 text-right font-mono">{b.rate}</td><td className="px-3 py-2 text-right font-mono font-bold text-text">{b.amount.toFixed(2)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
