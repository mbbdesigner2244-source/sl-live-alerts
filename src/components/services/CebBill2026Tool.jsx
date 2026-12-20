import React, { useState } from 'react';
import { Zap, AlertTriangle, ExternalLink } from 'lucide-react';
import { calculateCeb2026 } from '../../utils/slCalculators';
import { useApp } from '../../context/AppContext';

export default function CebBill2026Tool() {
  const { lang } = useApp();
  const [units, setUnits] = useState(150);
  const [days, setDays] = useState(30);
  const res = calculateCeb2026(units, days);

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-text flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            <span>{lang === 'si' ? 'CEB / EDL & LECO විදුලි බිල් ගණකය (2026)' : 'CEB / EDL & LECO Electricity Bill (2026)'}</span>
          </h3>
          <p className="text-xs text-muted mt-0.5">PUCSL Official Tariff (Effective May 11, 2026) + Grossed-up 2.5% SSCL</p>
        </div>
        <a href="https://www.pucsl.gov.lk/calculator/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline">
          <span>PUCSL Verify</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-text">{lang === 'si' ? 'මාසික ඒකක (kWh Units)' : 'Monthly Units (kWh)'}</label>
          <input type="number" min="0" max="2000" value={units} onChange={(e) => setUnits(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono font-extrabold text-text" />
          <input type="range" min="0" max="400" value={Math.min(400, Number(units) || 0)} onChange={(e) => setUnits(e.target.value)} className="w-full accent-primary" />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-text">{lang === 'si' ? 'බිල් චක්‍රයේ දින ගණන (Days)' : 'Billing Cycle Days'}</label>
          <input type="number" min="1" max="60" value={days} onChange={(e) => setDays(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono font-extrabold text-text" />
          <div className="text-[11px] font-bold text-primary">{res.band}</div>
        </div>
      </div>

      {res.isCliff && (
        <div className="rounded-2xl bg-danger/10 border border-danger/35 p-3.5 flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
          <p className="text-xs font-bold text-danger leading-relaxed">
            {lang === 'si' ? 'අවදානම් අනතුරු ඇඟවීම (Cliff Alert): ඒකක 60 හෝ 180 පැන්නොත් සියලුම ඒකක ඉහළ ගාස්තු කාණ්ඩයකින් නැවත ගණනය වේ!' : 'Cliff Alert: Crossing 60 or 180 units recalculates ALL units in a higher tariff band!'}
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Energy</div><div className="font-mono text-sm font-extrabold text-text">Rs. {res.energy.toLocaleString('en-LK', { minimumFractionDigits: 2 })}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Fixed Charge</div><div className="font-mono text-sm font-extrabold text-text">Rs. {res.fixed.toLocaleString('en-LK', { minimumFractionDigits: 2 })}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">SSCL (2.5% Gross)</div><div className="font-mono text-sm font-extrabold text-text">Rs. {res.sscl.toLocaleString('en-LK', { minimumFractionDigits: 2 })}</div></div>
        <div className="rounded-2xl bg-primary/12 border border-primary/35 p-3"><div className="text-[10px] font-bold text-primary">Total Bill</div><div className="font-mono text-base font-black text-primary">Rs. {res.total.toLocaleString('en-LK', { minimumFractionDigits: 2 })}</div></div>
      </div>

      <div className="rounded-2xl border border-border overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-elevated text-[10px] font-extrabold uppercase text-muted">
            <tr><th className="px-3 py-2">Block</th><th className="px-3 py-2 text-right">Units</th><th className="px-3 py-2 text-right">Rate (Rs.)</th><th className="px-3 py-2 text-right">Amount (Rs.)</th></tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {res.breakdown.map((b, i) => (
              <tr key={i}><td className="px-3 py-2 font-bold text-text">{b.label}</td><td className="px-3 py-2 text-right font-mono">{b.units}</td><td className="px-3 py-2 text-right font-mono">{b.rate.toFixed(2)}</td><td className="px-3 py-2 text-right font-mono font-bold text-text">{b.amount.toFixed(2)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
