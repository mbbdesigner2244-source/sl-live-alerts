import React, { useState } from 'react';
import { Receipt } from 'lucide-react';
import { calculateApit2026 } from '../../utils/slCalculators';
import { useApp } from '../../context/AppContext';

export default function SalaryTaxTool() {
  const { lang } = useApp();
  const [gross, setGross] = useState(250000);
  const res = calculateApit2026(gross);

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <div>
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <Receipt className="w-5 h-5 text-emerald-500" />
          <span>{lang === 'si' ? 'වැටුප් බදු (APIT) & EPF/ETF ගණකය (2025/2026)' : 'Salary Tax (APIT) & EPF/ETF Calculator'}</span>
        </h3>
        <p className="text-xs text-muted mt-0.5">IRD Table No. 01 — Rs. 150,000 monthly tax-free threshold</p>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-text">{lang === 'si' ? 'මාසික දළ වැටුප (Gross Monthly Salary — LKR)' : 'Monthly Gross Salary (LKR)'}</label>
        <input type="number" min="0" step="5000" value={gross} onChange={(e) => setGross(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3.5 py-2.5 font-mono text-base font-black text-text" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">APIT Tax / Month</div><div className="font-mono text-sm font-black text-rose-500">Rs. {res.apit.toLocaleString()}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">EPF Employee (8%)</div><div className="font-mono text-sm font-extrabold text-text">Rs. {res.epfEmployee.toLocaleString()}</div></div>
        <div className="rounded-2xl bg-emerald-500/12 border border-emerald-500/35 p-3 col-span-2 sm:col-span-1"><div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Net Take-Home Pay</div><div className="font-mono text-base font-black text-emerald-600 dark:text-emerald-400">Rs. {res.netPay.toLocaleString()}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">EPF Employer (12%)</div><div className="font-mono text-sm font-bold text-text">Rs. {res.epfEmployer.toLocaleString()}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">ETF Employer (3%)</div><div className="font-mono text-sm font-bold text-text">Rs. {res.etfEmployer.toLocaleString()}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Annual APIT Tax</div><div className="font-mono text-sm font-bold text-text">Rs. {res.annualTax.toLocaleString()}</div></div>
      </div>
    </div>
  );
}
